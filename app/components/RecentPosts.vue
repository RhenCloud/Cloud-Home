<script setup lang="ts">
import { computed } from "vue";
import { useAsyncData, queryCollection } from "#imports";
import { formatDate } from "~/utils/format";

const { data, error } = await useAsyncData("recent-posts", () =>
  queryCollection("content").where("published", "=", true).order("date", "DESC").limit(4).all()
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
</script>

<template>
  <section class="panel main-section">
    <h2 class="panel-title">
      <span>最近文章</span>
      <NuxtLink to="/archive" class="panel-subtitle">全部文章</NuxtLink>
    </h2>
    <p v-if="error" class="muted" role="alert">文章暂时无法加载，请稍后刷新重试。</p>
    <p v-else-if="!posts.length" class="muted">还没有发布的文章。</p>
    <BlogPostCard
      v-for="post in posts"
      v-else
      :key="post.path"
      :title="post.title"
      :description="post.description"
      :date="post.date"
      :path="post.path"
      :tags="post.tags"
    />
  </section>
</template>
