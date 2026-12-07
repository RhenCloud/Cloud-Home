<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{ repo: string }>();

interface RepoInfo {
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
}

const repo = computed(() => props.repo.trim());
const data = ref<RepoInfo | null>(null);
const failed = ref(false);

const formatCount = (n: number): string => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n));

if (import.meta.client) {
  $fetch<RepoInfo>(`https://api.github.com/repos/${repo.value}`)
    .then((res) => {
      data.value = res;
    })
    .catch(() => {
      failed.value = true;
    });
}
</script>

<template>
  <a
    v-if="data"
    :href="data.html_url"
    target="_blank"
    rel="noopener noreferrer"
    class="github-card"
  >
    <div class="github-card-head">
      <strong>{{ data.full_name }}</strong>
      <span v-if="data.language">{{ data.language }}</span>
      <span>★ {{ formatCount(data.stargazers_count) }}</span>
    </div>
    <p v-if="data.description">{{ data.description }}</p>
  </a>
  <span v-else-if="failed" class="github-card github-card-muted"
    >无法获取仓库信息（{{ repo }}）</span
  >
  <span v-else class="github-card github-card-muted">正在加载仓库信息…</span>
</template>

<style scoped>
.github-card {
  display: block;
  margin: 1.5em 0;
  padding: var(--sp-4) var(--sp-5);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--text);
  text-decoration: none;
  transition: border-color var(--dur) var(--ease);
}

a.github-card:hover {
  border-color: var(--primary);
}

.github-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--sp-3);
  font-size: var(--fs-sm);
}

.github-card-head strong {
  font-weight: 700;
}

.github-card-head span {
  font-size: var(--fs-xs);
  color: var(--text-3);
}

.github-card p {
  margin: var(--sp-2) 0 0;
  font-size: var(--fs-sm);
  color: var(--text-2);
}

.github-card-muted {
  font-size: var(--fs-sm);
  color: var(--text-3);
}
</style>
