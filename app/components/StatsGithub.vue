<template>
  <div>
    <div class="heatmap">
      <h3>提交热力图</h3>
      <p class="muted">过去一年的提交活动</p>
      <NuxtImg :src="heatmapUrl" alt="GitHub Heatmap" loading="lazy" />
    </div>
    <div class="lang-wrap">
      <h3>常用语言</h3>
      <p class="muted">按字节数统计</p>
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
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useFetch } from "#imports";
import { siteConfig } from "~/config";
import type { GithubLanguagesDTO } from "~/types/api";
import { langBarStyle, langColor } from "~/utils/stats";

const username = siteConfig.github.username;
const heatmapUrl = `https://ghchart.rshah.org/${username}`;

const { data: githubMeta } = useFetch<GithubLanguagesDTO | null>("/api/github", {
  default: () => null,
});

const languages = computed(() => githubMeta.value?.languages ?? []);
const topLanguages = computed(() => languages.value.slice(0, 5));
</script>

<style scoped>
.lang-wrap {
  margin-top: 12px;
}

.lang-list {
  display: flex;
  flex-direction: column;
}

.lang-row {
  padding: 10px 0;
}

.lang-row + .lang-row {
  border-top: 1px solid var(--color-border);
}

.lang-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--text-sm);
  font-weight: 500;
}

.lang-name {
  color: var(--color-text);
}

.lang-percent {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.lang-bar {
  margin-top: 8px;
  height: 6px;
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

.heatmap {
  margin-top: 12px;
}

.heatmap img {
  width: 100%;
  display: block;
  border-radius: 12px;
  border: 1px solid var(--color-border);
}

/* ghchart 仅输出浅色位图：暗色主题下反相处理 */
[data-theme="dark"] .heatmap img {
  filter: invert(0.92) hue-rotate(180deg);
  border-color: transparent;
}
</style>
