<script setup lang="ts">
import { computed } from "vue";
import { createError } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import BlogAside from "~/components/blog/BlogAside.vue";
import { useBlogPosts } from "~/composables/use-blog-posts";
import { TERM_LABEL, countTerms, termPath, termSlug, type TermKind } from "~/utils/taxonomy";

// 分类 / 标签页（DESIGN §9.5）：顶部筛选行 + PostCard 列表；slug 为空时是索引页，列出全部文章
const props = defineProps<{ kind: TermKind; slug: string | null }>();

const { posts, error } = await useBlogPosts();
const terms = computed(() => countTerms(posts.value, props.kind));
const current = computed(() => terms.value.find((t) => t.slug === props.slug) ?? null);

if (props.slug && !current.value && !error.value) {
  throw createError({
    statusCode: 404,
    statusMessage: `没有这个${TERM_LABEL[props.kind]}`,
    fatal: true,
  });
}

const list = computed(() =>
  props.slug
    ? posts.value.filter((p) => p[props.kind].some((t) => termSlug(t) === props.slug))
    : posts.value
);

const label = TERM_LABEL[props.kind];
const other: TermKind = props.kind === "tags" ? "categories" : "tags";

usePageSeo({
  title: () => (current.value ? `${label}：${current.value.name}` : label),
  description: () =>
    current.value
      ? `「${current.value.name}」${label}下的 ${current.value.count} 篇文章。`
      : `按${label}浏览全部文章。`,
});
</script>

<template>
  <PageColumns :aside-label="`博客${TERM_LABEL[other]}`">
    <header class="page-head">
      <div>
        <nav class="crumbs" aria-label="面包屑">
          <NuxtLink to="/archive">博客</NuxtLink>
          <template v-if="current">
            <span aria-hidden="true">/</span>
            <NuxtLink :to="`/${kind}`">{{ label }}</NuxtLink>
          </template>
        </nav>
        <h1>
          <template v-if="current">
            <span class="term-prefix" aria-hidden="true">{{ kind === "tags" ? "#" : "" }}</span
            >{{ current.name }}
          </template>
          <template v-else>{{ label }}</template>
        </h1>
        <p>
          <template v-if="current">{{ current.count }} 篇文章</template>
          <template v-else>{{ terms.length }} 个{{ label }} · 选一个筛选文章</template>
        </p>
      </div>
    </header>

    <nav class="tags term-filter" :aria-label="`按${label}筛选`">
      <NuxtLink
        class="tag tag--plain"
        :to="`/${kind}`"
        :aria-current="!current ? 'page' : undefined"
      >
        全部
      </NuxtLink>
      <NuxtLink
        v-for="t in terms"
        :key="t.slug"
        class="tag"
        :class="{ 'tag--plain': kind === 'categories' }"
        :to="termPath(kind, t.name)"
        :aria-current="current?.slug === t.slug ? 'page' : undefined"
      >
        {{ t.name }}<span class="tag-count mono-num">{{ t.count }}</span>
      </NuxtLink>
    </nav>

    <p v-if="error" class="card empty" role="alert">
      <Icon name="lucide:cloud-off" class="icon" />文章暂时无法加载，请稍后刷新重试。
    </p>
    <p v-else-if="!list.length" class="card empty">
      <Icon name="lucide:feather" class="icon" />还没有发布的文章。
    </p>
    <BlogPostCard
      v-for="post in list"
      v-else
      :key="post.path"
      :title="post.title"
      :description="post.description"
      :date="post.date"
      :path="post.path"
      :tags="post.tags"
      :category="post.categories[0]"
      :image="post.image"
      :image-size="post.imageSize"
    />

    <template #aside>
      <BlogAside :posts="posts" :show="[other]" />
    </template>
  </PageColumns>
</template>
