<template>
  <section v-if="projects.length" class="panel main-section">
    <h2 class="panel-title">
      <span>精选项目</span>
      <NuxtLink to="/projects" class="text-sm font-normal text-primary">全部项目</NuxtLink>
    </h2>
    <div class="grid gap-6 sm:grid-cols-2 sm:gap-8 project-grid">
      <article v-for="project in projects" :key="project.url" class="project-card">
        <h3 class="m-0 text-lg font-semibold">
          <NuxtLink :to="project.url" class="project-name">{{ project.name }}</NuxtLink>
        </h3>
        <p class="mt-2 mb-3 text-sm text-text-secondary leading-relaxed flex-1">
          {{ project.desc }}
        </p>
        <NuxtLink :to="project.url" class="project-link">查看仓库</NuxtLink>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { siteConfig } from "~/config";

// 首页先展示配置中的前两个项目，顺序由内容配置维护。
const projects = siteConfig.projects.slice(0, 2);
</script>

<style scoped>
.project-grid {
  gap: 1.25rem;
}

.project-card {
  display: flex;
  flex-direction: column;
  padding: 1.25rem 1.5rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-raised);
  transition: border-color var(--motion-duration) var(--motion-ease);
}

.project-card:hover {
  border-color: var(--color-primary);
}

.project-name:hover {
  color: var(--color-primary);
}

.project-link {
  color: var(--color-primary);
  font-size: var(--text-sm);
  font-weight: 500;
  margin-top: auto;
  padding-top: 0.5rem;
}
</style>
