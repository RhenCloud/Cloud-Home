<template>
  <section class="card panel flex flex-col gap-2.5">
    <h2 class="panel-title">{{ title }}</h2>
    <p class="panel-subtitle">{{ subtitle }}</p>
    <div class="grid grid-cols-1 gap-4 w-full max-w-275 mx-auto sm:grid-cols-2">
      <article
        v-for="item in items"
        :key="item.url"
        class="info-card friend-card"
        :class="hoverClass"
      >
        <div class="flex items-center justify-between mb-1.5">
          <div class="flex items-center gap-2 min-w-0">
            <NuxtImg
              v-if="avatarOf?.(item)"
              :src="avatarOf?.(item)"
              :alt="item.name"
              loading="lazy"
              class="w-12 h-12 rounded-full object-cover border border-white/15"
            />
            <h3 class="font-medium truncate m-0">{{ item.name }}</h3>
          </div>
          <span class="rounded-full px-2.5 py-1 text-xs shrink-0" :class="badgeClass">
            {{ badge }}
          </span>
        </div>

        <p class="text-sm text-white/60 flex-1 overflow-hidden truncate-lines-2 mb-2">
          {{ item.desc || fallbackDesc }}
        </p>

        <NuxtLink
          :to="item.url"
          class="inline-flex items-center gap-1.5 mt-auto shrink-0 font-semibold transition-all duration-200 hover:gap-2"
          :class="linkClass"
        >
          {{ linkText }} →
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
  badgeClass: string;
  linkText: string;
  linkClass: string;
  hoverClass: string;
  fallbackDesc?: string;
  avatarOf?: ((item: T) => string | undefined) | undefined;
}>();
</script>
