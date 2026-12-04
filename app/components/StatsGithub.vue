<template>
  <div>
    <div class="heatmap">
      <h3>提交热力图</h3>
      <p class="muted">我的提交热力图 · Activity Heatmap</p>
      <NuxtImg :src="heatmapUrl" alt="GitHub Heatmap" loading="lazy" />
    </div>
    <div class="lang-wrap">
      <h3>常用语言</h3>
      <p class="muted">我常用的语言 · Languages</p>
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
  gap: 10px;
}

.lang-row {
  background: rgb(255 255 255 / 0.04);
  border: 1px solid rgb(255 255 255 / 0.08);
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
  color: var(--color-text-primary);
}

.lang-percent {
  color: var(--color-text-dim);
  font-size: 0.9rem;
}

.lang-bar {
  margin-top: 6px;
  height: 8px;
  border-radius: 999px;
  background: rgb(255 255 255 / 0.05);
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
  border: 1px solid rgb(255 255 255 / 0.08);
}
</style>
