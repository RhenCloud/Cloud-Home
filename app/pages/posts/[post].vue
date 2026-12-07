<script setup lang="ts">
import { computed } from "vue";
import {
  createError,
  defineArticle,
  defineOgImage,
  definePageMeta,
  queryCollection,
  useAsyncData,
  useHead,
  useRoute,
  useSchemaOrg,
  useSeoMeta,
} from "#imports";
import CommentSection from "~/components/CommentSection.vue";
import { OG_AVATAR } from "~/composables/use-page-seo";
import { siteConfig } from "~/config";
import { formatDate } from "~/utils/format";
import { flattenToc, readingStats } from "~/utils/post";

definePageMeta({ layout: "aside", navKey: "/archive" });

const route = useRoute();
const { data: post, error } = await useAsyncData(`post-${route.path}`, () =>
  queryCollection("content").path(route.path).first()
);

if (error.value || !post.value) {
  throw createError({ statusCode: 404, statusMessage: "文章不存在", fatal: true });
}

// 上一篇 / 下一篇按发布日期排，旧 → 新
const { data: siblings } = await useAsyncData(`post-siblings-${route.path}`, () =>
  queryCollection("content")
    .where("published", "=", true)
    .order("date", "ASC")
    .select("path", "title")
    .all()
);

const pager = computed(() => {
  const list = siblings.value ?? [];
  const i = list.findIndex((p) => p.path === route.path);
  return i < 0 ? { prev: undefined, next: undefined } : { prev: list[i - 1], next: list[i + 1] };
});

const title = computed(() => post.value?.title ?? "");
const description = computed(() => post.value?.description ?? "");
const tags = computed(() => post.value?.tags ?? []);
const category = computed(() => post.value?.categories?.[0]);
const date = computed(() => formatDate(post.value?.date));
const updated = computed(() => {
  const d = formatDate(post.value?.updatedDate);
  return d && d !== date.value ? d : "";
});
const stats = computed(() => readingStats(post.value?.body));
const toc = computed(() => flattenToc(post.value?.body?.toc?.links ?? []));
const permalink = computed(() => `${siteConfig.siteMeta.url}${route.path}`);
const wordsText = computed(() => stats.value.words.toLocaleString("en-US"));

// canonical / og:url 由 @nuxtjs/seo 按路径生成，这里只补文章特有的信息
useHead({ title });
useSeoMeta({
  description,
  author: siteConfig.siteMeta.author,
  ogType: "article",
  articleAuthor: [siteConfig.siteMeta.author],
  articlePublishedTime: () =>
    post.value?.date ? new Date(post.value.date).toISOString() : undefined,
  articleModifiedTime: () => {
    const d = post.value?.updatedDate ?? post.value?.date;
    return d ? new Date(d).toISOString() : undefined;
  },
  articleSection: category,
  articleTag: tags,
});

// BlogPosting 结构化数据：搜索结果可显示发布日期与作者
useSchemaOrg([
  defineArticle({
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: () => post.value?.date,
    dateModified: () => post.value?.updatedDate ?? post.value?.date,
    // 数组字段的类型不收 ref / getter；文章数据在上面已 await 拿到（且每篇单独预渲染），直接取值
    keywords: [...tags.value],
    articleSection: category.value ? [category.value] : [],
    wordCount: () => stats.value.words,
    inLanguage: siteConfig.siteMeta.lang,
    image: () => post.value?.image,
  }),
]);

defineOgImage("Cloud", {
  title: title.value,
  description: description.value,
  eyebrow: category.value ? `博客 · ${category.value}` : "博客",
  meta: [date.value, `约 ${stats.value.minutes} 分钟`].filter(Boolean).join(" · "),
  siteName: siteConfig.siteMeta.title,
  avatar: OG_AVATAR,
});
</script>

<template>
  <PageColumns class="post-columns" aside-label="文章目录">
    <article class="card article">
      <nav class="crumbs" aria-label="面包屑">
        <NuxtLink to="/archive">博客</NuxtLink>
        <template v-if="category">
          <span aria-hidden="true">/</span>
          <NuxtLink :to="`/categories/${category.toLowerCase()}`">{{ category }}</NuxtLink>
        </template>
      </nav>

      <h1 class="article-title">{{ title }}</h1>

      <div class="post-meta">
        <span
          ><Icon name="lucide:calendar" class="icon" aria-hidden="true" /><time
            class="mono-num"
            :datetime="date"
            >{{ date }}</time
          ></span
        >
        <template v-if="updated">
          <span class="sep" aria-hidden="true">·</span>
          <span
            >更新于 <time class="mono-num" :datetime="updated">{{ updated }}</time></span
          >
        </template>
        <span class="sep" aria-hidden="true">·</span>
        <span class="mono-num">{{ wordsText }} 字</span>
        <span class="sep" aria-hidden="true">·</span>
        <span>约 {{ stats.minutes }} 分钟</span>
      </div>

      <div v-if="tags.length" class="tags">
        <NuxtLink v-for="tag in tags" :key="tag" class="tag" :to="`/tags/${tag.toLowerCase()}`">{{
          tag
        }}</NuxtLink>
      </div>

      <p v-if="description" class="lede">{{ description }}</p>

      <img
        v-if="post?.image"
        class="cover"
        :src="post.image"
        :alt="post.alt ?? ''"
        :width="post.imageSize?.width"
        :height="post.imageSize?.height"
        fetchpriority="high"
      />

      <details v-if="toc.length" class="toc-mobile card--quiet">
        <summary><Icon name="lucide:list" class="icon" aria-hidden="true" />目录</summary>
        <ol>
          <li v-for="item in toc" :key="item.id" :class="{ sub: item.sub }">
            <a :href="`#${item.id}`">{{ item.text }}</a>
          </li>
        </ol>
      </details>

      <ContentRenderer v-if="post" class="prose" :value="post" />

      <section class="card--quiet copyright" aria-label="版权声明">
        <strong>{{ title }}</strong
        ><br />
        <a class="muted" :href="route.path">{{ permalink }}</a
        ><br />
        <span class="faint">
          本文采用
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans" rel="license"
            >CC BY-NC-SA 4.0</a
          >
          许可，转载请注明出处。
        </span>
      </section>

      <nav
        v-if="pager.prev || pager.next"
        class="card-grid card-grid--2 pager"
        aria-label="上一篇与下一篇"
      >
        <NuxtLink v-if="pager.prev" class="card" :to="pager.prev.path">
          <span class="dir"><Icon name="lucide:chevron-left" aria-hidden="true" />上一篇</span>
          <span class="card-title">{{ pager.prev.title }}</span>
        </NuxtLink>
        <span v-else aria-hidden="true" />
        <NuxtLink v-if="pager.next" class="card next" :to="pager.next.path">
          <span class="dir">下一篇<Icon name="lucide:chevron-right" aria-hidden="true" /></span>
          <span class="card-title">{{ pager.next.title }}</span>
        </NuxtLink>
      </nav>
    </article>

    <!-- 按路径重新挂载：giscus 的 pathname 映射只在加载时读取一次 -->
    <CommentSection :key="route.path" />

    <template v-if="toc.length" #aside>
      <BlogPostToc :items="toc" />
    </template>
  </PageColumns>
</template>
