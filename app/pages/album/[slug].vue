<template>
  <div v-if="data" class="stack">
    <header class="page-head">
      <div>
        <nav class="crumbs" aria-label="面包屑">
          <NuxtLink to="/album">相册</NuxtLink>
        </nav>
        <h1>{{ data.album.title }}</h1>
        <p v-if="data.album.description">{{ data.album.description }}</p>
        <div class="post-meta">
          <span class="mono-num">{{ data.album.count }} 张</span>
          <template v-if="data.album.updatedAt">
            <span class="sep">·</span>
            <span
              >最近更新
              <time class="mono-num" :datetime="data.album.updatedAt">{{
                formatDate(data.album.updatedAt)
              }}</time></span
            >
          </template>
        </div>
      </div>
    </header>

    <JustifiedGallery v-if="data.photos.length" :photos="data.photos" />
    <div v-else class="card empty">
      <Icon name="lucide:cloud" class="icon" aria-hidden="true" />
      这个相册还是空的
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { createError, definePageMeta, useFetch, useRoute } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import JustifiedGallery from "~/components/gallery/JustifiedGallery.vue";
import type { AlbumDetail } from "~/types/gallery";
import { formatDate } from "~/utils/format";

definePageMeta({ layout: "wide" });

const route = useRoute();
const slug = computed(() => String(route.params.slug));

const { data, error } = await useFetch<AlbumDetail>(() => `/api/gallery/${slug.value}`, {
  key: `gallery-${slug.value}`,
});
if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusCode === 404 ? "相册不存在" : "相册暂时打不开",
    fatal: true,
  });
}

usePageSeo({
  title: () => data.value?.album.title ?? "相册",
  description: () => data.value?.album.description ?? "相册",
});
</script>
