<template>
  <div class="stack">
    <header class="page-head">
      <div>
        <h1>相册</h1>
        <p>随手拍下的天空、路上和桌面。</p>
      </div>
    </header>

    <div v-if="error" class="card empty">
      <Icon name="lucide:cloud-off" class="icon" aria-hidden="true" />
      相册暂时打不开，稍后再试
      <button type="button" class="btn btn--ghost" @click="refresh()">
        <Icon name="lucide:refresh-cw" />重试
      </button>
    </div>
    <div v-else-if="!albums.length" class="card empty">
      <Icon name="lucide:cloud" class="icon" aria-hidden="true" />
      还没有相册，过段时间再来看看
    </div>
    <div v-else class="albums">
      <NuxtLink
        v-for="a in albums"
        :key="a.slug"
        class="card card--flush album-card"
        :to="`/album/${a.slug}`"
      >
        <span class="al-cover" :style="{ background: placeholderCss(a.coverPlaceholder) }">
          <img v-if="a.cover" :src="a.cover" alt="" loading="lazy" decoding="async" />
          <Icon v-else name="lucide:images" aria-hidden="true" />
        </span>
        <div class="al-info">
          <h2 class="card-title">{{ a.title }}</h2>
          <div class="post-meta">
            <span class="mono-num">{{ a.count }} 张</span>
            <template v-if="a.updatedAt">
              <span class="sep">·</span>
              <time class="mono-num" :datetime="a.updatedAt">{{ a.updatedAt.slice(0, 7) }}</time>
            </template>
          </div>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { definePageMeta, useFetch } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import type { AlbumSummary } from "~/types/gallery";
import { placeholderCss } from "~/utils/gallery";

definePageMeta({ layout: "wide" });
usePageSeo({
  title: "相册",
  description: "RhenCloud 的相册。",
});

const { data, error, refresh } = await useFetch<AlbumSummary[]>("/api/gallery", {
  key: "gallery-albums",
});
const albums = computed(() => data.value ?? []);
</script>
