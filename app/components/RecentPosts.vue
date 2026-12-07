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
    category: post.categories[0],
    image: post.image,
    imageSize: post.imageSize,
  }))
);
</script>

<template>
  <section class="region rise" style="--i: 3" aria-labelledby="recent-posts-title">
    <div class="section-title">
      <h2 id="recent-posts-title">最近文章</h2>
      <NuxtLink class="more" to="/archive">全部文章<Icon name="lucide:arrow-right" /></NuxtLink>
    </div>
    <p v-if="error" class="empty" role="alert">
      <Icon name="lucide:cloud-off" />文章暂时无法加载，请稍后刷新重试。
    </p>
    <p v-else-if="!posts.length" class="empty"><Icon name="lucide:feather" />还没有发布的文章。</p>
    <div v-else class="stack">
      <BlogPostCard
        v-for="post in posts"
        :key="post.path"
        :title="post.title"
        :description="post.description"
        :date="post.date"
        :path="post.path"
        :tags="post.tags"
        :category="post.category"
        :image="post.image"
        :image-size="post.imageSize"
      />
    </div>
  </section>
</template>
