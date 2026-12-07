<script setup lang="ts">
import { computed } from "vue";
import { definePageMeta } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import BlogAside from "~/components/blog/BlogAside.vue";
import { useBlogPosts, type PostSummary } from "~/composables/use-blog-posts";

definePageMeta({ layout: "aside" });
usePageSeo({
  title: "博客",
  description: "所有已发布的文章，按年份归档。",
});

const { posts, error } = await useBlogPosts();

// 按年份分组（DESIGN §9.5）：每年一张卡片，内为 MM-DD + 标题的紧凑行
const groups = computed(() => {
  const map = new Map<string, PostSummary[]>();
  for (const post of posts.value) {
    const year = post.date.slice(0, 4) || "未知";
    map.set(year, [...(map.get(year) ?? []), post]);
  }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
});
</script>

<template>
  <PageColumns aside-label="分类与标签">
    <header class="page-head">
      <div>
        <h1>博客</h1>
        <p>
          共 <span class="mono-num">{{ posts.length }}</span> 篇文章，按时间倒序。
        </p>
      </div>
      <div class="end">
        <a class="btn btn--secondary" href="/rss.xml"><Icon name="lucide:rss" />RSS 订阅</a>
      </div>
    </header>

    <p v-if="error" class="card empty" role="alert">
      <Icon name="lucide:cloud-off" class="icon" />文章暂时无法加载，请稍后刷新重试。
    </p>
    <p v-else-if="!posts.length" class="card empty">
      <Icon name="lucide:feather" class="icon" />还没有发布的文章。
    </p>
    <section
      v-for="[year, list] in groups"
      v-else
      :key="year"
      class="region archive-year"
      :aria-labelledby="`year-${year}`"
    >
      <h2 :id="`year-${year}`" class="year-head">
        <span class="mono-num">{{ year }}</span>
        <span class="faint">{{ list.length }} 篇</span>
      </h2>
      <ol class="card archive-list">
        <li v-for="post in list" :key="post.path">
          <NuxtLink :to="post.path" class="archive-row">
            <time class="mono-num" :datetime="post.date">{{ post.date.slice(5) }}</time>
            <span class="title">{{ post.title }}</span>
            <span v-if="post.categories[0]" class="cat">{{ post.categories[0] }}</span>
          </NuxtLink>
        </li>
      </ol>
    </section>

    <template #aside>
      <BlogAside :posts="posts" />
    </template>
  </PageColumns>
</template>
