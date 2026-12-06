<script setup lang="ts">
import { computed } from "vue";
import { definePageMeta, useAsyncData, useHead, queryCollection } from "#imports";
definePageMeta({ layout: "aside" });
useHead({ title: "标签" });

const { data } = await useAsyncData("all-tags", () =>
  queryCollection("content").where("published", "=", true).all()
);

// 标签名统一小写作为路径，与文章页链接保持一致
const tags = computed(() => {
  const counts = new Map<string, number>();
  for (const post of data.value ?? []) {
    for (const tag of post.tags ?? []) {
      const key = tag.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
});
</script>

<template>
  <PageColumns>
    <section class="panel main-section">
      <h2 class="panel-title"><span>标签</span></h2>
      <p v-if="!tags.length" class="muted">暂无标签。</p>
      <div v-else class="flex flex-wrap gap-2">
        <NuxtLink v-for="[tag, count] in tags" :key="tag" :to="`/tags/${tag}`" class="badge">
          {{ tag }} <span class="opacity-60">{{ count }}</span>
        </NuxtLink>
      </div>
    </section>
  </PageColumns>
</template>
