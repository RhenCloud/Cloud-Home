<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { useRoute } from "#imports";
import MusicPanel from "~/components/music/MusicPanel.vue";
import { useMusic } from "~/composables/use-music";

/**
 * rail 底部的迷你播放器（DESIGN §8.9）：
 * 40px 圆形封面（播放时外圈 --accent 进度环），点封面 = 播放 / 暂停；
 * 点歌名或长按封面 = 向右弹出完整面板。
 */
const { state, current, progress, load, toggle } = useMusic();
const root = useTemplateRef<HTMLElement>("root");
const titleEl = useTemplateRef<HTMLElement>("titleEl");
const route = useRoute();

const R = 21;
const CIRC = 2 * Math.PI * R;
const dashOffset = computed(() => CIRC * (1 - progress.value));

const label = computed(() => {
  if (state.status === "error") return "歌单加载失败";
  if (!current.value) return "加载歌单中";
  return `${current.value.title} - ${current.value.artist}`;
});

/* 长按封面打开面板；长按后的 click 不再触发播放 */
let pressTimer: ReturnType<typeof setTimeout> | undefined;
let longPressed = false;
function pressStart(): void {
  longPressed = false;
  pressTimer = setTimeout(() => {
    longPressed = true;
    state.panelOpen = true;
  }, 500);
}
function pressEnd(): void {
  clearTimeout(pressTimer);
}
function onCoverClick(): void {
  if (longPressed) return;
  void toggle();
}

/* 歌名比 68px 宽时才滚动 */
const overflow = ref(false);
function measure(): void {
  const el = titleEl.value;
  overflow.value = Boolean(el && el.scrollWidth > el.clientWidth + 1);
}
watch(current, () => requestAnimationFrame(measure));

const titleBtn = useTemplateRef<HTMLButtonElement>("titleBtn");

/** Esc 关闭面板并把焦点还给歌名按钮（焦点不一定在面板里） */
function onKeydown(e: KeyboardEvent): void {
  if (e.key === "Escape" && state.panelOpen) {
    state.panelOpen = false;
    titleBtn.value?.focus();
  }
}

function onPointerDown(e: PointerEvent): void {
  if (state.panelOpen && root.value && !root.value.contains(e.target as Node)) {
    state.panelOpen = false;
  }
}

watch(
  () => route.fullPath,
  () => (state.panelOpen = false)
);

onMounted(() => {
  // 歌单不抢首屏：空闲时再取
  if ("requestIdleCallback" in window) window.requestIdleCallback(() => void load());
  else setTimeout(() => void load(), 1200);
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("keydown", onKeydown);
  requestAnimationFrame(measure);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  document.removeEventListener("keydown", onKeydown);
  clearTimeout(pressTimer);
});
</script>

<template>
  <div ref="root" class="rail-player" :class="{ 'is-playing': state.playing }">
    <button
      v-tip="{ text: label, placement: 'right' }"
      type="button"
      class="rp-cover"
      :class="{ 'is-error': state.status === 'error' }"
      :aria-label="state.playing ? `暂停：${label}` : `播放：${label}`"
      :disabled="state.status === 'error'"
      @click="onCoverClick"
      @pointerdown="pressStart"
      @pointerup="pressEnd"
      @pointerleave="pressEnd"
      @contextmenu.prevent
    >
      <img v-if="current?.cover" :src="current.cover" alt="" width="40" height="40" />
      <span v-else-if="state.status === 'loading' || state.status === 'idle'" class="skeleton ph" />
      <span v-else class="ph"><Icon name="lucide:music-2" /></span>
      <svg class="ring" viewBox="0 0 46 46" aria-hidden="true">
        <circle class="ring-track" cx="23" cy="23" :r="R" />
        <circle
          class="ring-bar"
          cx="23"
          cy="23"
          :r="R"
          :stroke-dasharray="CIRC"
          :stroke-dashoffset="dashOffset"
        />
      </svg>
      <span v-if="!state.playing && state.status === 'ready'" class="rp-play" aria-hidden="true">
        <Icon name="lucide:play" />
      </span>
    </button>
    <button
      ref="titleBtn"
      type="button"
      class="rp-title"
      aria-haspopup="dialog"
      :aria-expanded="state.panelOpen"
      :aria-label="`打开播放器：${label}`"
      @click="state.panelOpen = !state.panelOpen"
    >
      <span ref="titleEl" class="rp-marquee" :class="{ run: overflow && state.playing }">
        <span>{{ current?.title ?? (state.status === "error" ? "歌单失败" : "音乐") }}</span>
      </span>
    </button>
    <Transition name="flyout">
      <MusicPanel v-if="state.panelOpen" floating @close="state.panelOpen = false" />
    </Transition>
  </div>
</template>
