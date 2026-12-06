<script setup lang="ts">
import { useTemplateRef } from "vue";
import GalleryLightbox from "~/components/gallery/GalleryLightbox.vue";
import type { Photo } from "~/types/gallery";
import { photoMeta, placeholderCss } from "~/utils/gallery";

// 等高行缩略图：宽高比来自数据，不等图片加载就能排好版，不会跳动
defineProps<{ photos: Photo[] }>();
const lightbox = useTemplateRef<InstanceType<typeof GalleryLightbox>>("lightbox");
</script>

<template>
  <div class="justified">
    <button
      v-for="(p, i) in photos"
      :key="p.src"
      type="button"
      class="shot"
      :style="{ '--r': (p.width / p.height).toFixed(3), '--ph': placeholderCss(p.placeholder) }"
      :aria-label="`查看大图：${p.caption || photoMeta(p).join(' · ') || `第 ${i + 1} 张`}`"
      @click="lightbox?.open(i)"
    >
      <!-- button 内只能放短语内容，所以不用 figure -->
      <img
        :src="p.thumb ?? p.src"
        alt=""
        :width="p.width"
        :height="p.height"
        loading="lazy"
        decoding="async"
      />
      <span v-if="photoMeta(p).length" class="shot-meta" aria-hidden="true">
        <Icon v-if="p.location" name="lucide:map-pin" />{{ photoMeta(p).join(" · ") }}
      </span>
    </button>
  </div>
  <GalleryLightbox ref="lightbox" :photos="photos" />
</template>
