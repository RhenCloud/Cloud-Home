<script setup lang="ts">
import { computed } from "vue";
import { definePageMeta, useAsyncData, useHead, useRoute, queryCollection } from "#imports";
import { formatDate } from "~/utils/format";

definePageMeta({ layout: "aside" });

const route = useRoute();
const tag = computed(() => String(route.params.tag ?? "").toLowerCase());
useHead({ title: () => `标签：${tag.value}` });

const { data } = await useAsyncData(`tag-${tag.value}`, () =>
  queryCollection("content").where("published", "=", true).order("date", "DESC").all()
);

const posts = computed(() =>
  (data.value ?? [])
    .filter((post) => (post.tags ?? []).some((t) => t.toLowerCase() === tag.value))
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
        <span>{{ tag }}</span>
        <NuxtLink to="/tags" class="panel-subtitle">全部标签</NuxtLink>
      </h2>
      <p v-if="!posts.length" class="muted">这个标签下还没有文章。</p>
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
