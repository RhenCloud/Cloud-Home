<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import type { TocItem } from "~/utils/post";

// 文章目录卡片（DESIGN §9.2）：滚动高亮当前章节、平滑移动的竖线、阅读进度、回到顶部。
const { items, target = ".article" } = defineProps<{ items: TocItem[]; target?: string }>();

const activeId = ref<string | null>(null);
const progress = ref(0);
const list = useTemplateRef<HTMLOListElement>("list");
const bar = ref({ top: 0, height: 0 });

// 标题滚过视口顶部这条线即视为进入该章节
const ACTIVE_LINE = 120;
let frame = 0;

function measure(): void {
  frame = 0;
  let current: string | null = null;
  for (const item of items) {
    const el = document.getElementById(item.id);
    if (el && el.getBoundingClientRect().top <= ACTIVE_LINE) current = item.id;
  }
  activeId.value = current ?? items[0]?.id ?? null;

  const article = document.querySelector<HTMLElement>(target);
  if (article) {
    const rect = article.getBoundingClientRect();
    const span = rect.height - window.innerHeight;
    progress.value = span <= 0 ? 100 : Math.min(100, Math.max(0, (-rect.top / span) * 100));
  }
}

function schedule(): void {
  if (!frame) frame = requestAnimationFrame(measure);
}

watch(activeId, async (id) => {
  await nextTick();
  const link = list.value?.querySelector<HTMLElement>(`a[data-id="${CSS.escape(id ?? "")}"]`);
  if (!link) return;
  bar.value = { top: link.offsetTop, height: link.offsetHeight };
  // 目录过长时让当前项留在卡片可视区内
  link.scrollIntoView({ block: "nearest" });
});

onMounted(() => {
  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
});

const percent = computed(() => `${Math.round(progress.value)}%`);

function toTop(): void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}
</script>

<template>
  <nav class="card toc toc-card" aria-label="文章目录">
    <div class="card-head"><Icon name="lucide:list" class="icon" aria-hidden="true" />目录</div>
    <div class="toc-track">
      <span
        v-show="bar.height"
        class="toc-bar"
        aria-hidden="true"
        :style="{ transform: `translateY(${bar.top}px)`, height: `${bar.height}px` }"
      />
      <ol ref="list">
        <li v-for="item in items" :key="item.id" :class="{ sub: item.sub }">
          <a
            :href="`#${item.id}`"
            :data-id="item.id"
            :aria-current="activeId === item.id ? 'location' : undefined"
            >{{ item.text }}</a
          >
        </li>
      </ol>
    </div>
    <div class="toc-foot">
      <span class="mono-num" aria-label="阅读进度">{{ percent }}</span>
      <span class="progress" aria-hidden="true"><i :style="{ width: percent }" /></span>
      <button type="button" class="btn btn--ghost" @click="toTop">
        <Icon name="lucide:arrow-up" aria-hidden="true" />顶部
      </button>
    </div>
  </nav>
</template>
