<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from "vue";

defineProps<{
  title: string;
  description: string;
  date: string;
  path: string;
  tags?: string[];
  category?: string;
  image?: string;
}>();

// 缩略图仅作装饰（标题已承载信息），加载失败时直接隐藏。
// SSR 输出的 <img> 可能在水合前就已失败，挂载时补查一次。
const thumbFailed = ref(false);
const thumb = useTemplateRef<{ $el: HTMLImageElement }>("thumb");

onMounted(() => {
  const el = thumb.value?.$el;
  if (el?.complete && el.naturalWidth === 0) thumbFailed.value = true;
});
</script>

<template>
  <NuxtLink class="card post-card" :to="path">
    <div class="min-w-0">
      <div class="post-meta">
        <time class="mono-num" :datetime="date">{{ date }}</time>
        <template v-if="category">
          <span class="sep" aria-hidden="true">·</span><span>{{ category }}</span>
        </template>
      </div>
      <h3 class="card-title">{{ title }}</h3>
      <p v-if="description" class="post-excerpt">{{ description }}</p>
      <div v-if="tags?.length" class="tags">
        <span v-for="tag in tags.slice(0, 3)" :key="tag" class="tag">{{ tag }}</span>
      </div>
    </div>
    <NuxtImg
      v-if="image && !thumbFailed"
      ref="thumb"
      class="post-thumb"
      :src="image"
      alt=""
      loading="lazy"
      @error="thumbFailed = true"
    />
  </NuxtLink>
</template>
