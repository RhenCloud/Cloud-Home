<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from "vue";

// 覆盖 @nuxtjs/mdc 的 ProseImg：可点击放大，alt 作为图注（DESIGN §2.3）。
// Markdown 图片通常包在 <p> 里，所以只用行内元素，放大层 Teleport 到 body。
const props = withDefaults(
  defineProps<{ src?: string; alt?: string; width?: string | number; height?: string | number }>(),
  { src: "", alt: "", width: undefined, height: undefined }
);

const open = ref(false);
const dialog = useTemplateRef<HTMLDialogElement>("dialog");

async function show(): Promise<void> {
  open.value = true;
  await nextTick();
  dialog.value?.showModal();
}

function close(): void {
  dialog.value?.close();
}
</script>

<template>
  <span class="prose-figure">
    <button
      type="button"
      class="prose-zoom"
      :aria-label="props.alt ? `放大图片：${props.alt}` : '放大图片'"
      @click="show"
    >
      <img :src="props.src" :alt="props.alt" :width="width" :height="height" loading="lazy" />
    </button>
    <span v-if="props.alt" class="prose-caption">{{ props.alt }}</span>
  </span>
  <Teleport v-if="open" to="body">
    <dialog
      ref="dialog"
      class="lightbox"
      aria-label="图片预览"
      @close="open = false"
      @click="close"
    >
      <img :src="props.src" :alt="props.alt" />
    </dialog>
  </Teleport>
</template>
