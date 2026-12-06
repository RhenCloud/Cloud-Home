<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import type { Photo } from "~/types/gallery";
import { photoMeta, placeholderCss } from "~/utils/gallery";

// 灯箱（DESIGN §8.8）：原生 dialog，Esc 关闭、←/→ 切换，底部「说明 · 时间 · 地点 · 3/24」
const props = defineProps<{ photos: Photo[] }>();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const index = ref(0);
const photo = computed(() => props.photos[index.value]);
const info = computed(() =>
  photo.value ? [photo.value.caption ?? "", ...photoMeta(photo.value)].filter(Boolean) : []
);

function open(i: number): void {
  index.value = i;
  dialog.value?.showModal();
}

function go(step: number): void {
  const next = index.value + step;
  if (next >= 0 && next < props.photos.length) index.value = next;
}

function onKey(e: KeyboardEvent): void {
  if (e.key === "ArrowLeft") go(-1);
  else if (e.key === "ArrowRight") go(1);
}

defineExpose({ open });
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="gallery-lightbox"
      aria-label="查看照片"
      @keydown="onKey"
      @click.self="dialog?.close()"
    >
      <div class="lb-top">
        <button type="button" class="lb-btn" aria-label="关闭" @click="dialog?.close()">
          <Icon name="lucide:x" />
        </button>
      </div>
      <div v-if="photo" class="lb-stage" @click.self="dialog?.close()">
        <img
          :key="photo.src"
          :src="photo.src"
          :alt="photo.caption ?? ''"
          :width="photo.width"
          :height="photo.height"
          :style="{ '--ph': placeholderCss(photo.placeholder) }"
        />
        <button
          type="button"
          class="lb-btn lb-prev"
          aria-label="上一张"
          :disabled="index === 0"
          @click="go(-1)"
        >
          <Icon name="lucide:chevron-left" />
        </button>
        <button
          type="button"
          class="lb-btn lb-next"
          aria-label="下一张"
          :disabled="index === photos.length - 1"
          @click="go(1)"
        >
          <Icon name="lucide:chevron-right" />
        </button>
      </div>
      <p class="lb-info" aria-live="polite">
        <template v-for="(t, i) in info" :key="i">
          <span>{{ t }}</span
          ><span class="sep" aria-hidden="true">·</span>
        </template>
        <span class="mono-num">{{ index + 1 }} / {{ photos.length }}</span>
      </p>
    </dialog>
  </Teleport>
</template>
