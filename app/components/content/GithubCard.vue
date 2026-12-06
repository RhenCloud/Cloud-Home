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
  margin: 1.5rem 0;
  padding: 1rem 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-raised);
  color: var(--color-text);
}

.github-card:hover {
  border-color: var(--color-primary);
  color: var(--color-text);
}

.github-card-head {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  font-size: var(--text-sm);
}

.github-card-head span {
  color: var(--color-text-muted);
}

.github-card p {
  margin: 0.5rem 0 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.github-card-muted {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
</style>
