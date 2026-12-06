<script setup lang="ts">
import { computed } from "vue";
import type { PostSummary } from "~/composables/use-blog-posts";
import { TERM_LABEL, countTerms, termPath, type TermKind } from "~/utils/taxonomy";

// 博客侧栏：分类列表（带篇数）+ 标签云；show 控制显示哪些卡片
const props = withDefaults(
  defineProps<{ posts: PostSummary[]; show?: TermKind[]; active?: string | null }>(),
  { show: () => ["categories", "tags"], active: null }
);

const categories = computed(() => countTerms(props.posts, "categories"));
const tags = computed(() => countTerms(props.posts, "tags"));
</script>

<template>
  <section
    v-if="show.includes('categories') && categories.length"
    class="card"
    aria-labelledby="aside-categories"
  >
    <div class="card-head">
      <Icon name="lucide:folder" class="icon" aria-hidden="true" />
      <h2 id="aside-categories">{{ TERM_LABEL.categories }}</h2>
      <NuxtLink class="end" to="/categories">全部 →</NuxtLink>
    </div>
    <ul class="term-list">
      <li v-for="c in categories" :key="c.slug">
        <NuxtLink
          :to="termPath('categories', c.name)"
          :aria-current="active === c.slug ? 'page' : undefined"
        >
          <span class="ellipsis">{{ c.name }}</span>
          <span class="mono-num faint">{{ c.count }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>

  <section v-if="show.includes('tags') && tags.length" class="card" aria-labelledby="aside-tags">
    <div class="card-head">
      <Icon name="lucide:tags" class="icon" aria-hidden="true" />
      <h2 id="aside-tags">{{ TERM_LABEL.tags }}</h2>
      <NuxtLink class="end" to="/tags">全部 →</NuxtLink>
    </div>
    <div class="tags">
      <NuxtLink
        v-for="t in tags"
        :key="t.slug"
        class="tag"
        :to="termPath('tags', t.name)"
        :aria-current="active === t.slug ? 'page' : undefined"
      >
        {{ t.name }}<span class="tag-count mono-num">{{ t.count }}</span>
      </NuxtLink>
    </div>
  </section>
</template>
