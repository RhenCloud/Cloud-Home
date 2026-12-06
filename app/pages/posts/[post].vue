<script setup lang="ts">
import { computed } from "vue";
import { createError, useAsyncData, useHead, useRoute, queryCollection } from "#imports";
import { siteConfig } from "~/config";
import { formatDate } from "~/utils/format";

const route = useRoute();
const { data: post, error } = await useAsyncData(`post-${route.path}`, () =>
  queryCollection("content").path(route.path).first()
);

if (error.value || !post.value) {
  throw createError({ statusCode: 404, statusMessage: "文章不存在", fatal: true });
}

const title = computed(() => post.value?.title ?? "");
const description = computed(() => post.value?.description ?? "");
const tags = computed(() => post.value?.tags ?? []);
const toc = computed(() => post.value?.body?.toc?.links ?? []);

useHead({
  title,
  meta: [
    { name: "description", content: description },
    { name: "author", content: siteConfig.siteMeta.author },
  ],
  link: [{ rel: "canonical", href: `${siteConfig.siteMeta.url}${route.path}` }],
});
</script>

<template>
  <main class="page">
    <article class="panel main-section post">
      <header class="post-header">
        <time class="post-date" :datetime="post?.date ? formatDate(post.date) : undefined">
          {{ formatDate(post?.date) }}
        </time>
        <h1 class="post-title">{{ title }}</h1>
        <p class="post-desc">{{ description }}</p>
        <div v-if="tags.length" class="post-tags">
          <NuxtLink v-for="tag in tags" :key="tag" :to="`/tags/${tag.toLowerCase()}`" class="badge">
            {{ tag }}
          </NuxtLink>
        </div>
      </header>

      <div class="post-layout">
        <div class="post-body">
          <ContentRenderer v-if="post" :value="post" />
        </div>

        <aside v-if="toc.length" class="post-toc">
          <nav aria-label="目录">
            <h2 class="post-toc-title">目录</h2>
            <ul>
              <li v-for="link in toc" :key="link.id">
                <NuxtLink :to="`#${link.id}`">{{ link.text }}</NuxtLink>
              </li>
            </ul>
          </nav>
        </aside>
      </div>

      <footer class="post-footer">
        <NuxtLink to="/archive">返回博客</NuxtLink>
        <a href="/rss.xml">RSS 订阅</a>
      </footer>
    </article>
  </main>
</template>

<style scoped>
.post {
  max-width: var(--main-max-width);
}

.post-header {
  padding-bottom: 1.5rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid var(--color-border);
}

.post-date {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.post-title {
  font-size: var(--text-2xl);
  line-height: 1.3;
  margin-top: 0.5rem;
  overflow-wrap: anywhere;
}

.post-desc {
  margin-top: 0.75rem;
  color: var(--color-text-secondary);
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 1rem;
}

.post-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.5rem;
}

/* 目录在宽屏贴右侧，窄屏隐藏，避免挤压正文 */
@media (min-width: 1024px) {
  .post-layout {
    grid-template-columns: minmax(0, 1fr) 180px;
    gap: 3rem;
  }

  .post-toc {
    position: sticky;
    top: 5rem;
    align-self: start;
  }
}

@media (max-width: 1023px) {
  .post-toc {
    display: none;
  }
}

.post-toc-title {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-text-muted);
  margin-bottom: 0.75rem;
}

.post-toc ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.post-toc a {
  display: block;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.post-toc a:hover {
  color: var(--color-primary);
}

.post-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 3rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--color-border);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}
</style>
