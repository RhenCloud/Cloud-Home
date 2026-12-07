<template>
  <footer ref="root" class="footer">
    <button
      v-if="footer.hitokoto.enable && quote"
      v-tip="'换一句'"
      type="button"
      class="hitokoto"
      @click="fetchHitokoto"
    >
      「{{ quote }}」<span v-if="from" class="faint"> —— {{ from }}</span>
    </button>

    <p class="num">
      <template v-if="hasStats">
        访客 {{ fmt(stats.visitors) }}<span class="sep">·</span>浏览 {{ fmt(stats.pageviews)
        }}<span class="sep">·</span>
      </template>
      已运行 {{ runningDays }} 天
    </p>

    <p>
      © {{ yearRange }}
      <a :href="footer.copyright.url">{{ footer.copyright.owner }}</a>
      <template v-if="footer.beian">
        <span class="sep">·</span>
        <a :href="footer.beianLink" target="_blank" rel="noopener">{{ footer.beian }}</a>
      </template>
      <span class="sep">·</span>
      <a href="/rss.xml">RSS</a>
      <span class="sep">·</span>
      <a href="/sitemap.xml">站点地图</a>
    </p>
  </footer>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import { useFetch } from "#imports";
import { footer, siteMeta, umami } from "~/config";
import type { UmamiStatsDTO } from "~/types/api";

const quote = ref("");
const from = ref("");

/**
 * umami 关闭时不调用 useFetch，零请求。
 * 不用 `skip`：Nuxt 的 `skip` 与 `default` 在 vue-tsc 下类型重载冲突（TS2769）。
 */
const emptyStats = (): UmamiStatsDTO => ({ pageviews: 0, visitors: 0 });
const statsRef = umami.enable
  ? useFetch<UmamiStatsDTO>("/api/stats", { server: false, lazy: true, default: emptyStats }).data
  : ref<UmamiStatsDTO>(emptyStats());

const stats = computed(() => statsRef.value ?? emptyStats());
const hasStats = computed(() => stats.value.pageviews > 0 || stats.value.visitors > 0);

const nf = new Intl.NumberFormat("zh-CN");
const fmt = (n: number): string => nf.format(n);

const DAY = 86_400_000;
const runningDays = Math.max(
  1,
  Math.floor((Date.now() - new Date(`${siteMeta.startDate}T00:00:00+08:00`).getTime()) / DAY)
);

const thisYear = new Date().getFullYear();
const yearRange =
  thisYear > footer.copyright.year ? `${footer.copyright.year}–${thisYear}` : `${thisYear}`;

const hitokotoUrl = (): string => {
  const url = new URL("https://v1.hitokoto.cn/");
  footer.hitokoto.type
    .split("&")
    .map((t) => t.trim())
    .filter(Boolean)
    .forEach((t) => url.searchParams.append("c", t));
  return url.toString();
};

const fetchHitokoto = async (): Promise<void> => {
  try {
    const resp = await fetch(hitokotoUrl());
    const data = (await resp.json()) as { hitokoto?: string; from?: string };
    quote.value = data.hitokoto ?? "";
    from.value = data.from ?? "";
  } catch {
    // 一言失败时整行隐藏，不打扰
  }
};

/**
 * 一言等页脚快滚到时再取：页脚在首屏之外，打开页面就请求既多一次第三方请求，
 * 又会在页面刚加载时触发一次昂贵的重排（随机句子里常有字体子集外的字，需要找回退字体）。
 */
const root = useTemplateRef<HTMLElement>("root");
let observer: IntersectionObserver | null = null;

onMounted(() => {
  if (!footer.hitokoto.enable) return;
  if (!root.value || !("IntersectionObserver" in window)) {
    void fetchHitokoto();
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer?.disconnect();
      observer = null;
      void fetchHitokoto();
    },
    { rootMargin: "600px 0px" }
  );
  observer.observe(root.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>
