<script setup lang="ts">
import { computed } from "vue";
import { definePageMeta, useAsyncData, useHead, queryCollection } from "#imports";
import { formatDate } from "~/utils/format";

definePageMeta({ order: 1, label: "博客" });
useHead({
  title: "博客",
  meta: [{ name: "description", content: "所有已发布的文章。" }],
});

const { data, error } = await useAsyncData("archive-posts", () =>
  queryCollection("content").where("published", "=", true).order("date", "DESC").all()
);

const posts = computed(() =>
  (data.value ?? []).map((post) => ({
    path: post.path,
    title: post.title,
    description: post.description,
    date: formatDate(post.date),
    tags: post.tags,
  }))
);

// 按年份分组，便于回看
const groups = computed(() => {
  const map = new Map<string, typeof posts.value>();
  for (const post of posts.value) {
    const year = post.date.slice(0, 4) || "未知";
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
});
</script>

<template>
  <main class="page">
    <section class="panel main-section">
      <h2 class="panel-title">
        <span>博客</span>
        <a href="/rss.xml" class="panel-subtitle">RSS 订阅</a>
      </h2>

      <p v-if="error" class="muted" role="alert">文章暂时无法加载，请稍后刷新重试。</p>
      <p v-else-if="!posts.length" class="muted">还没有发布的文章。</p>

      <div v-for="[year, list] in groups" v-else :key="year" class="archive-group">
        <h3 class="archive-year">{{ year }}</h3>
        <BlogPostCard
          v-for="post in list"
          :key="post.path"
          :title="post.title"
          :description="post.description"
          :date="post.date"
          :path="post.path"
          :tags="post.tags"
        />
      </div>
    </section>
  </main>
</template>

<style scoped>
.archive-group {
  margin-top: 1.5rem;
}

.archive-year {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text-muted);
  margin-bottom: 0.25rem;
}
</style>
