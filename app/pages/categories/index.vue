<script setup lang="ts">
import { computed } from "vue";
import { definePageMeta, useAsyncData, useHead, queryCollection } from "#imports";
definePageMeta({ layout: "aside" });
useHead({ title: "分类" });

const { data } = await useAsyncData("all-categories", () =>
  queryCollection("content").where("published", "=", true).all()
);

const categories = computed(() => {
  const counts = new Map<string, number>();
  for (const post of data.value ?? []) {
    for (const cat of post.categories ?? []) {
      const key = cat.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
});
</script>

<template>
  <PageColumns>
    <section class="panel main-section">
      <h2 class="panel-title"><span>分类</span></h2>
      <p v-if="!categories.length" class="muted">暂无分类。</p>
      <div v-else class="flex flex-wrap gap-2">
        <NuxtLink
          v-for="[cat, count] in categories"
          :key="cat"
          :to="`/categories/${cat}`"
          class="badge"
        >
          {{ cat }} <span class="opacity-60">{{ count }}</span>
        </NuxtLink>
      </div>
    </section>
  </PageColumns>
</template>
