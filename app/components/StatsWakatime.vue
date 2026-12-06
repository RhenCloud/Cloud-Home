<template>
  <div>
    <div class="stats-wrap">
      <h3>编码统计</h3>
      <p class="muted">
        {{ activeTab === "weekly" ? "最近7天 · Last 7 Days" : "所有时间 · All Time" }}
      </p>
      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-value">{{
            currentData?.total_seconds ? formatSecondsAsTime(currentData.total_seconds) : "N/A"
          }}</span>
          <span class="stat-label">总时间</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{
            currentData?.daily_average ? formatSecondsAsTime(currentData.daily_average) : "N/A"
          }}</span>
          <span class="stat-label">日均</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ currentData?.days_including_holidays ?? "N/A" }}</span>
          <span class="stat-label">统计天数</span>
        </div>
      </div>
    </div>

    <div v-if="currentData?.languages && currentData.languages.length" class="lang-wrap">
      <h3>编程语言</h3>
      <p class="muted">语言使用统计 · Languages</p>
      <div class="lang-chart">
        <ul class="list lang-list">
          <li v-for="lang in topLanguages" :key="lang.name" class="lang-row">
            <div class="lang-label">
              <span class="dot" :style="{ background: langColor(lang.name, languages) }" />
              <span class="lang-name">{{ lang.name }}</span>
              <span class="lang-percent">{{ lang.percent }}%</span>
            </div>
            <div class="lang-bar">
              <span class="lang-bar-fill" :style="langBarStyle(lang, languages)" />
            </div>
          </li>
        </ul>
      </div>
    </div>

    <div v-if="allTimeData" class="wakatime-tabs">
      <div class="wakatime-mini-tabs">
        <button
          class="wakatime-tab-button"
          :class="{ active: activeTab === 'weekly' }"
          @click="activeTab = 'weekly'"
        >
          最近7天
        </button>
        <button
          class="wakatime-tab-button"
          :class="{ active: activeTab === 'allTime' }"
          @click="activeTab = 'allTime'"
        >
          所有时间
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useFetch } from "#imports";
import { siteConfig } from "~/config";
import type { LangStat, WakatimeResponse } from "~/types/api";
import { formatSecondsAsTime, langBarStyle, langColor } from "~/utils/stats";

const wakapi = siteConfig.wakapi;

const activeTab = ref<"weekly" | "allTime">("weekly");

/**
 * wakapi 关闭时不调用 useFetch，零请求。
 * 不用 `skip`：Nuxt 的 `skip` 与 `default` 在 vue-tsc 下类型重载冲突
 * （default 泛型槽被推断为 Ref<undefined>，TS2769）。
 */
const wakaData = wakapi.enable
  ? useFetch<WakatimeResponse>("/api/wakatime", {
      server: false,
      lazy: true,
      default: () => ({ weekly: null, allTime: null }),
    }).data
  : ref<WakatimeResponse>({ weekly: null, allTime: null });

const weeklyData = computed(() => wakaData.value.weekly);
const allTimeData = computed(() => wakaData.value.allTime);

const currentData = computed(() =>
  activeTab.value === "weekly" ? weeklyData.value : allTimeData.value
);

const languages = computed<LangStat[]>(() => currentData.value?.languages ?? []);
const topLanguages = computed(() => languages.value.slice(0, 5));
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.stat-item {
  text-align: center;
  padding: 1rem;
  background: var(--color-surface-raised);
  border-radius: 8px;
  border: 1px solid var(--color-border);
}

.stat-value {
  display: block;
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--color-text);
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.wakatime-tabs {
  margin-top: 1rem;
}

.wakatime-mini-tabs {
  display: flex;
  gap: 0.25rem;
  justify-content: center;
}

.wakatime-tab-button {
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--color-border);
  background: var(--color-surface-raised);
  color: var(--color-text);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.75rem;
}

.wakatime-tab-button:hover {
  background: var(--color-border);
}

.wakatime-tab-button.active {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.lang-wrap {
  margin-top: 12px;
}

.lang-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.lang-row {
  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 8px 10px;
}

.lang-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.lang-name {
  color: var(--color-text);
}

.lang-percent {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.lang-bar {
  margin-top: 6px;
  height: 8px;
  border-radius: 999px;
  background: var(--color-surface-overlay);
  overflow: hidden;
}

.lang-bar-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease;
}

.dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 6px;
}
</style>
