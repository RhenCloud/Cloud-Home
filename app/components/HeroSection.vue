<template>
  <section
    class="main-section flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-7 pb-2 text-center sm:text-left"
  >
    <NuxtImg
      class="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border border-border shrink-0"
      :src="profile.avatar"
      alt="avatar"
      loading="eager"
    />
    <div class="min-w-0 pt-1">
      <h1 class="hero-name text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
        {{ profile.name }}
      </h1>
      <p class="mt-4 text-text-secondary text-lg max-w-[34rem] leading-relaxed">
        {{ profile.bio }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { siteConfig } from "~/config";

const profile = siteConfig.profile;
</script>

<style scoped>
/* 展示字承担视觉层级，保留安静的纯色标题。 */
.hero-name {
  font-family: var(--font-display);
  color: var(--color-text);
}
</style>
