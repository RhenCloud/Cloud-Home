<script setup lang="ts">
import { computed } from "vue";
import type { NuxtError } from "#app";
import { clearError, useHead, useRoute } from "#imports";

// 错误页（DESIGN §9.5）：aside 布局无侧栏；404 = 大号数字 +「这朵云飘走了」+ 回首页 / 去归档
const props = defineProps<{ error: NuxtError }>();

const route = useRoute();
const code = computed(() => props.error.statusCode ?? 500);
const notFound = computed(() => code.value === 404);

/** 页面自己抛的 404 带中文说明（如「没有这个标签」），默认的英文 Page not found 不展示 */
const detail = computed(() => {
  const msg = props.error.statusMessage ?? "";
  if (!msg || /^page not found/i.test(msg)) return null;
  return notFound.value || import.meta.dev ? msg : null;
});

useHead({
  title: () => (notFound.value ? "404 · 页面不存在" : `${code.value} · 出错了`),
  meta: [{ name: "robots", content: "noindex" }],
});

const go = (to: string): Promise<void> => clearError({ redirect: to });
const retry = (): void => location.reload();
</script>

<template>
  <NuxtLayout name="aside">
    <PageColumns>
      <section class="card err" aria-labelledby="err-title">
        <div class="err-code mono-num" aria-hidden="true">
          {{ code }}
          <Icon :name="notFound ? 'lucide:cloud' : 'lucide:cloud-lightning'" class="err-cloud" />
        </div>
        <h1 id="err-title">{{ notFound ? "这朵云飘走了" : "云层出了点故障" }}</h1>
        <p class="muted">
          <template v-if="notFound">你要找的页面不存在，可能被移动或删除了。</template>
          <template v-else>服务器暂时没处理好这个请求，稍后再试试。</template>
        </p>
        <p v-if="detail" class="err-detail">{{ detail }}</p>
        <p v-if="notFound" class="err-path mono-num">{{ route.fullPath }}</p>

        <div class="err-actions">
          <button type="button" class="btn btn--primary" @click="go('/')">
            <Icon name="lucide:house" />回首页
          </button>
          <button v-if="notFound" type="button" class="btn btn--secondary" @click="go('/archive')">
            <Icon name="lucide:book-open" />去归档
          </button>
          <button v-else type="button" class="btn btn--secondary" @click="retry">
            <Icon name="lucide:refresh-cw" />重试
          </button>
        </div>
      </section>
    </PageColumns>
  </NuxtLayout>
</template>

<style scoped>
.err {
  display: grid;
  justify-items: center;
  gap: var(--sp-2);
  margin-top: var(--sp-6);
  padding: var(--sp-7) var(--sp-5);
  text-align: center;
}

.err-code {
  position: relative;
  font-size: clamp(88px, 18vw, 144px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.04em;
  color: var(--primary);
}

/* 一朵小云从数字右上角慢慢飘走（减少动态时静止） */
.err-cloud {
  position: absolute;
  top: -0.05em;
  right: -0.45em;
  font-size: 0.32em;
  color: var(--accent);
  animation: drift 6s ease-in-out infinite alternate;
}

@keyframes drift {
  from {
    translate: 0 0;
  }

  to {
    translate: 0.6em -0.2em;
    opacity: 0.5;
  }
}

h1 {
  margin-top: var(--sp-4);
  font-size: var(--fs-xl);
}

.err-detail {
  font-size: var(--fs-sm);
  color: var(--text-2);
}

.err-path {
  max-width: 100%;
  padding: 2px var(--sp-2);
  border-radius: var(--radius-xs);
  background: var(--surface-2);
  font-size: var(--fs-xs);
  color: var(--text-3);
  overflow-wrap: anywhere;
}

.err-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--sp-2);
  margin-top: var(--sp-4);
}

@media (prefers-reduced-motion: reduce) {
  .err-cloud {
    animation: none;
  }
}
</style>
