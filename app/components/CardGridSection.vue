<template>
  <section class="panel flex flex-col">
    <h2 class="panel-title">
      <span>{{ title }}</span>
      <span class="flex items-center gap-4">
        <slot name="actions" />
        <span class="panel-subtitle">{{ subtitle }}</span>
      </span>
    </h2>
    <div class="grid grid-cols-1 gap-3 w-full sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="item in items" :key="item.url" class="info-card friend-card">
        <div class="flex items-center justify-between mb-1.5">
          <div class="flex items-center gap-2 min-w-0">
            <NuxtImg
              v-if="avatarOf?.(item)"
              :src="avatarOf?.(item)"
              :alt="item.name"
              loading="lazy"
              class="w-10 h-10 rounded-full object-cover border border-border"
            />
            <h3 class="font-medium truncate m-0">{{ item.name }}</h3>
          </div>
          <span class="badge shrink-0">{{ badge }}</span>
        </div>

        <p class="text-sm text-text-secondary flex-1 overflow-hidden truncate-lines-2 mb-2">
          {{ item.desc || fallbackDesc }}
        </p>

        <NuxtLink
          :to="item.url"
          class="card-link inline-flex items-center gap-1.5 mt-auto shrink-0"
        >
          {{ linkText }}
          <span aria-hidden="true">→</span>
        </NuxtLink>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts" generic="T extends { name: string; url: string; desc?: string }">
defineProps<{
  title: string;
  subtitle: string;
  items: T[];
  badge: string;
  linkText: string;
  fallbackDesc?: string;
  avatarOf?: ((item: T) => string | undefined) | undefined;
}>();
</script>

<style scoped>
.card-link {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 500;
  transition: color var(--motion-duration) var(--motion-ease);
}

.card-link:hover {
  color: var(--color-primary);
}
</style>
