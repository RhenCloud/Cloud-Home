<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  useTemplateRef,
} from "vue";
import { useColorPrefs } from "~/composables/use-color-prefs";
import { siteConfig } from "~/config";

/**
 * 评论区（giscus）：留言页、友链页与文章页共用。默认插槽显示在评论框上方（如友链申请格式）。
 * - 滚动到附近才加载 giscus（iframe 较重，文章页大多数人读不到底部）
 * - 主题跟随站点亮暗与配色，切换时 giscus 会收到新主题地址并原地换肤
 */
const props = withDefaults(defineProps<{ title?: string; term?: string }>(), {
  title: "评论",
  term: undefined,
});

const { enable, giscus } = siteConfig.comments;
const id = useId();
const root = useTemplateRef<HTMLElement>("root");
const near = ref(false);
const failed = ref(false);
const { theme, palette } = useColorPrefs();

const Giscus = defineAsyncComponent({
  loader: () => import("@giscus/vue"),
  onError: (_err, _retry, fail) => {
    failed.value = true;
    fail();
  },
});

// 自定义主题必须是绝对地址（由 giscus.app 的 iframe 加载）
const origin = ref("");
const themeUrl = computed(
  () =>
    `${origin.value}/css/giscus/${theme.value}${palette.value === "sakura" ? "-sakura" : ""}.css`
);

let observer: IntersectionObserver | undefined;
onMounted(() => {
  origin.value = location.origin;
  if (!("IntersectionObserver" in window)) {
    near.value = true;
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        near.value = true;
        observer?.disconnect();
      }
    },
    { rootMargin: "600px 0px" }
  );
  if (root.value) observer.observe(root.value);
});
onBeforeUnmount(() => observer?.disconnect());

function retry(): void {
  failed.value = false;
  location.reload();
}
</script>

<template>
  <section v-if="enable" ref="root" class="card comments" :aria-labelledby="id">
    <header class="card-head">
      <Icon name="lucide:message-circle" class="icon" aria-hidden="true" />
      <h2 :id="id">{{ props.title }}</h2>
      <a
        class="end"
        :href="`https://github.com/${giscus.repo}/discussions`"
        target="_blank"
        rel="noopener"
      >
        GitHub Discussions ↗
      </a>
    </header>

    <div v-if="$slots.default" class="comments-intro">
      <slot />
    </div>

    <div v-if="failed" class="empty">
      <Icon name="lucide:cloud-off" class="icon" aria-hidden="true" />
      评论区加载失败，可能是网络连不上 giscus.app
      <button type="button" class="btn btn--ghost" @click="retry">
        <Icon name="lucide:refresh-cw" />重试
      </button>
    </div>
    <div v-else class="comments-body" :aria-busy="!near">
      <component
        :is="Giscus"
        v-if="near && origin"
        :repo="giscus.repo"
        :repo-id="giscus.repoId"
        :category="giscus.category"
        :category-id="giscus.categoryId"
        :mapping="props.term ? 'specific' : giscus.mapping"
        :term="props.term"
        :reactions-enabled="giscus.reactionsEnabled"
        :emit-metadata="giscus.emitMetadata"
        :input-position="giscus.inputPosition"
        :theme="themeUrl"
        lang="zh-CN"
        loading="lazy"
      />
      <!-- 首次加载前的占位，高度接近评论框，避免页面跳动 -->
      <div v-else class="comments-ph" aria-hidden="true">
        <span class="skeleton" style="width: 30%; height: 14px" />
        <span class="skeleton" style="height: 120px" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.card-head h2 {
  font: inherit;
}

.comments-intro {
  margin-bottom: var(--sp-4);
  padding-bottom: var(--sp-4);
  border-bottom: 1px dashed var(--line);
}

.comments-body {
  min-height: 180px;
}

.comments-ph {
  display: grid;
  gap: var(--sp-3);
}
</style>
