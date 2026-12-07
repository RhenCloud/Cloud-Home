<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from "vue";
import { useFetch } from "#imports";
import { siteConfig } from "~/config";
import type { MinecraftSkin } from "~/types/api";

/**
 * 关于页侧栏：Minecraft 皮肤与 Mojang 披风的 3D 展示。
 * - 不自转；拖动可随意旋转（OrbitControls），滚轮缩放关闭以免抢页面滚动
 * - 「看披风」开关：把模型平滑转到背面 / 正面
 * - skinview3d（含 three.js）只在卡片接近视口时才加载；不支持 WebGL 时退回 2D 头像
 */
type Viewer = import("skinview3d").SkinViewer;

const { username } = siteConfig.minecraft;
const { data, status, refresh } = useFetch<MinecraftSkin>("/api/minecraft", {
  key: "minecraft-skin",
  server: false,
  lazy: true,
});

const root = useTemplateRef<HTMLElement>("root");
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
const viewer = shallowRef<Viewer | null>(null);
const near = ref(false);
const ready = ref(false);
const noWebgl = ref(false);
const showBack = ref(false);

const WIDTH = 252;
const HEIGHT = 300;
const FRONT = -0.45; // 稍微侧身，比正对镜头更有立体感

let observer: IntersectionObserver | undefined;
let raf = 0;

function hasWebgl(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** 把模型（而不是相机）转到目标角度；拖动过视角也没关系，开关语义是「模型朝前 / 朝后」 */
function turnTo(target: number): void {
  const wrapper = viewer.value?.playerWrapper;
  if (!wrapper) return;
  cancelAnimationFrame(raf);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const from = wrapper.rotation.y;
  if (reduce) {
    wrapper.rotation.y = target;
    return;
  }
  const start = performance.now();
  const step = (t: number): void => {
    const k = Math.min(1, (t - start) / 450);
    const ease = 1 - (1 - k) ** 3;
    wrapper.rotation.y = from + (target - from) * ease;
    if (k < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}

async function mount(skin: MinecraftSkin): Promise<void> {
  if (!canvas.value || viewer.value) return;
  if (!hasWebgl()) {
    noWebgl.value = true;
    return;
  }
  const { SkinViewer } = await import("skinview3d");
  const v = new SkinViewer({
    canvas: canvas.value,
    width: WIDTH,
    height: HEIGHT,
    model: skin.model,
    zoom: 0.82,
    fov: 50,
  });
  v.autoRotate = false;
  v.controls.enableZoom = false;
  v.controls.enablePan = false;
  v.globalLight.intensity = 2.6;
  v.cameraLight.intensity = 0.7;
  v.playerWrapper.rotation.y = FRONT;
  viewer.value = v;
  try {
    await v.loadSkin(skin.skin, { model: skin.model });
    if (skin.cape) await v.loadCape(skin.cape);
    ready.value = true;
  } catch {
    noWebgl.value = true;
  }
}

watch(showBack, (back) => turnTo(back ? FRONT + Math.PI : FRONT));

/** 视角拖乱了可以一键回正 */
function resetView(): void {
  viewer.value?.resetCameraPose();
  turnTo(showBack.value ? FRONT + Math.PI : FRONT);
}

watch([near, data], ([n, d]) => {
  if (n && d) void mount(d);
});

onMounted(() => {
  if (!("IntersectionObserver" in window)) {
    near.value = true;
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        near.value = true;
        observer?.disconnect();
      }
    },
    { rootMargin: "300px 0px" }
  );
  if (root.value) observer.observe(root.value);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  cancelAnimationFrame(raf);
  viewer.value?.dispose();
});
</script>

<template>
  <section ref="root" class="card mc-card" aria-labelledby="mc-card-title">
    <h2 id="mc-card-title" class="card-head">
      <Icon name="lucide:box" class="icon" aria-hidden="true" />Minecraft
      <a
        class="end"
        :href="`https://namemc.com/profile/${username}`"
        target="_blank"
        rel="noopener"
      >
        NameMC ↗
      </a>
    </h2>

    <div v-if="status === 'error'" class="empty">
      <Icon name="lucide:cloud-off" class="icon" aria-hidden="true" />
      连不上 Mojang，稍后再试
      <button type="button" class="btn btn--ghost" @click="refresh()">
        <Icon name="lucide:refresh-cw" />重试
      </button>
    </div>

    <template v-else>
      <div class="mc-stage" :class="{ ready }">
        <span v-if="!ready && !noWebgl" class="skeleton mc-ph" aria-hidden="true" />
        <img
          v-if="noWebgl && data"
          class="mc-fallback"
          :src="`https://mc-heads.net/body/${data.uuid}/180`"
          :alt="`${data.name} 的皮肤`"
          width="120"
          height="270"
        />
        <canvas
          v-show="!noWebgl"
          ref="canvas"
          class="mc-canvas"
          :width="WIDTH"
          :height="HEIGHT"
          role="img"
          :aria-label="`${username} 的 Minecraft 皮肤 3D 模型，可拖动旋转${data?.cape ? '，带 Mojang 披风' : ''}`"
        />
      </div>

      <div class="mc-foot">
        <span class="mc-name mono-num">{{ data?.name ?? username }}</span>
        <span class="mc-acts">
          <button
            v-if="ready"
            v-tip="'视角回正'"
            type="button"
            class="btn btn--ghost btn--icon"
            aria-label="视角回正"
            @click="resetView"
          >
            <Icon name="lucide:rotate-ccw" />
          </button>
          <button
            v-if="data?.cape"
            type="button"
            class="mc-switch"
            role="switch"
            :aria-checked="showBack"
            :disabled="!ready"
            @click="showBack = !showBack"
          >
            <span class="track" aria-hidden="true"><span class="thumb" /></span>
            看披风
          </button>
        </span>
      </div>
      <p v-if="ready" class="mc-hint">拖动可以旋转</p>
    </template>
  </section>
</template>

<style scoped>
.mc-card {
  min-width: 0;
}

.mc-stage {
  position: relative;
  display: grid;
  place-items: center;
  height: 300px;
  margin: 0 calc(-1 * var(--sp-2));
  border-radius: var(--radius-sm);
  background:
    radial-gradient(ellipse 60% 8% at 50% 92%, oklch(0.3 0.03 262 / 0.14), transparent 70%),
    linear-gradient(var(--surface-2), var(--surface));
}

.mc-canvas {
  max-width: 100%;
  cursor: grab;
  touch-action: pan-y;
  opacity: 0;
  transition: opacity 300ms var(--ease);
}

.mc-canvas:active {
  cursor: grabbing;
}

.ready .mc-canvas {
  opacity: 1;
}

.mc-ph {
  position: absolute;
  width: 96px;
  height: 220px;
  border-radius: var(--radius-sm);
}

.mc-fallback {
  height: 240px;
  width: auto;
  image-rendering: pixelated;
}

.mc-foot {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  margin-top: var(--sp-3);
}

.mc-name {
  font-weight: 700;
}

.mc-acts {
  display: flex;
  align-items: center;
  gap: var(--sp-1);
  margin-left: auto;
}

.mc-acts .btn--icon {
  width: 32px;
  height: 32px;
}

/* 开关：与 DESIGN §11 一致用 role="switch" + aria-checked */
.mc-switch {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  height: 32px;
  padding: 0 var(--sp-2);
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  font: inherit;
  font-size: var(--fs-sm);
  color: var(--text-2);
  cursor: pointer;
}

.mc-switch:hover:not(:disabled) {
  background: var(--surface-2);
}

.mc-switch:disabled {
  cursor: default;
  opacity: 0.5;
}

.mc-switch:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.track {
  position: relative;
  width: 30px;
  height: 18px;
  border-radius: var(--radius-full);
  background: var(--line);
  transition: background-color var(--dur) var(--ease);
}

.thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: var(--radius-full);
  background: var(--surface);
  box-shadow: 0 1px 2px oklch(0 0 0 / 0.2);
  transition: translate var(--dur) var(--ease);
}

.mc-switch[aria-checked="true"] {
  color: var(--text);
}

.mc-switch[aria-checked="true"] .track {
  background: var(--primary);
}

.mc-switch[aria-checked="true"] .thumb {
  translate: 12px 0;
}

.mc-hint {
  margin-top: var(--sp-1);
  font-size: var(--fs-xs);
  color: var(--text-3);
}
</style>
