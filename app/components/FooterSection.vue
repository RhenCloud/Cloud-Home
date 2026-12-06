<template>
  <footer class="site-footer mt-auto w-full flex flex-col gap-1 text-center">
    <!-- 一言 -->
    <p v-if="showHitokoto && quote" class="text-text-muted text-sm m-0 mb-2">
      「{{ quote }}」<span v-if="from" class="ml-1.5">—— {{ from }}</span>
    </p>

    <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-text-muted">
      <!-- 访问统计 -->
      <span v-if="hasStats">👁️ {{ stats?.visitors }} · 📊 {{ stats?.pageviews }}</span>
      <span v-if="hasStats" aria-hidden="true" class="opacity-40">·</span>

      <!-- 备案信息 -->
      <NuxtLink
        v-if="contact?.beian"
        :to="contact.beianLink || '/'"
        class="text-text-muted transition-colors duration-150 hover:text-primary"
      >
        {{ contact.beian }}
      </NuxtLink>

      <!-- 版权行 -->
      <span v-if="contact?.copyright">
        © {{ contact.copyright.year }}
        <a :href="contact.copyright.url" class="text-inherit">{{ contact.copyright.owner }}</a>
      </span>

      <!-- 技术栈 -->
      <span aria-hidden="true" class="opacity-40">·</span>
      <span>
        Powered by
        <a
          href="https://nuxt.com"
          target="_blank"
          rel="noreferrer"
          class="hover:text-primary transition-colors"
          >Nuxt 4</a
        >
      </span>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useFetch } from "#imports";
import { siteConfig } from "~/config";
import type { UmamiStatsDTO } from "~/types/api";
const contact = siteConfig.footer;
const quote = ref("");
const from = ref("");
const showHitokoto = siteConfig.footer.hitokoto.enable;

/**
 * umami 关闭时不调用 useFetch，零请求。
 * 不用 `skip`：Nuxt 的 `skip` 与 `default` 在 vue-tsc 下类型重载冲突
 * （default 泛型槽被推断为 Ref<undefined>，TS2769）。
 */
const stats = siteConfig.umami.enable
  ? useFetch<UmamiStatsDTO>("/api/stats", {
      server: false,
      lazy: true,
      default: () => ({ pageviews: 0, visitors: 0 }),
    }).data
  : ref<UmamiStatsDTO>({ pageviews: 0, visitors: 0 });

/** 与旧行为一致：仅当有非零数据时展示统计行 */
const hasStats = computed(
  () => (stats.value?.pageviews ?? 0) > 0 || (stats.value?.visitors ?? 0) > 0
);

const buildHitokotoUrl = (): string => {
  const type = siteConfig.footer.hitokoto.type;
  const url = new URL("https://v1.hitokoto.cn/");
  if (Array.isArray(type)) {
    type.filter(Boolean).forEach((t) => url.searchParams.append("c", t));
  } else if (typeof type === "string") {
    type
      .split("&")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((t) => url.searchParams.append("c", t));
  }
  return url.toString();
};

const fetchHitokoto = async (): Promise<void> => {
  try {
    const resp = await fetch(buildHitokotoUrl());
    const data = (await resp.json()) as { hitokoto?: string; from?: string };
    quote.value = data.hitokoto || "";
    from.value = data.from || "";
  } catch (e) {
    console.warn("Hitokoto fetch failed", e);
  }
};

onMounted(() => {
  if (showHitokoto) fetchHitokoto();
});
</script>
