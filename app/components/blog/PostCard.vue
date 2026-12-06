<script setup lang="ts">
defineProps<{
  title: string;
  description: string;
  date: string;
  path: string;
  tags?: string[];
}>();
</script>

<template>
  <article class="post-card">
    <time class="post-card-date" :datetime="date">{{ date }}</time>
    <h3 class="post-card-title">
      <NuxtLink :to="path">{{ title }}</NuxtLink>
    </h3>
    <p class="post-card-desc">{{ description }}</p>
    <div v-if="tags?.length" class="post-card-tags">
      <NuxtLink
        v-for="tag in tags.slice(0, 3)"
        :key="tag"
        :to="`/tags/${tag.toLowerCase()}`"
        class="badge"
      >
        {{ tag }}
      </NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.post-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.25rem 0;
  border-top: 1px solid var(--color-border);
}

.post-card-date {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.post-card-title {
  font-size: var(--text-lg);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.post-card-desc {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.8;
}

.post-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.25rem;
}
</style>
