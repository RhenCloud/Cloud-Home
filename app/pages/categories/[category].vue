<script setup lang="ts">
import { computed } from "vue";
import { definePageMeta, useAsyncData, useHead, useRoute, queryCollection } from "#imports";
import { formatDate } from "~/utils/format";

definePageMeta({ layout: "aside" });

const route = useRoute();
const category = computed(() => String(route.params.category ?? "").toLowerCase());
useHead({ title: () => `分类：${category.value}` });

const { data } = await useAsyncData(`category-${category.value}`, () =>
  queryCollection("content").where("published", "=", true).order("date", "DESC").all()
);

const posts = computed(() =>
  (data.value ?? [])
    .filter((post) => (post.categories ?? []).some((c) => c.toLowerCase() === category.value))
    .map((post) => ({
      path: post.path,
      title: post.title,
      description: post.description,
      date: formatDate(post.date),
      tags: post.tags,
    }))
);
</script>

<template>
  <PageColumns>
    <section class="panel main-section">
      <h2 class="panel-title">
        <span>{{ category }}</span>
        <NuxtLink to="/categories" class="panel-subtitle">全部分类</NuxtLink>
      </h2>
      <p v-if="!posts.length" class="muted">这个分类下还没有文章。</p>
      <BlogPostCard
        v-for="post in posts"
        :key="post.path"
        :title="post.title"
        :description="post.description"
        :date="post.date"
        :path="post.path"
      />
    </section>
  </PageColumns>
</template>
