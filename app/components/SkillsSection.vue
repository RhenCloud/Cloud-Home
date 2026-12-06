<template>
  <section class="panel main-section flex flex-col">
    <h2 class="panel-title">
      <span>技能专长</span>
      <span class="panel-subtitle">我常用的工具与技术</span>
    </h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
      <article v-for="group in skills" :key="group.title" class="min-w-0">
        <header class="mb-3">
          <h3 class="text-base font-semibold m-0">{{ group.title }}</h3>
        </header>
        <div class="flex flex-wrap gap-2">
          <span v-for="item in group.items" :key="item" class="inline-flex items-center p-1">
            <NuxtImg
              :src="iconSrc(item)"
              :alt="item"
              :title="item"
              loading="lazy"
              class="w-6 h-6 rounded-2xl"
            />
          </span>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { siteConfig } from "~/config";

const skills = siteConfig.skills;

const iconSrc = (id: string): string =>
  `https://skillicons.dev/icons?i=${encodeURIComponent(id)}&theme=dark`;
</script>
