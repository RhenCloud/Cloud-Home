<template>
  <header class="page-switcher">
    <div class="switcher-inner">
      <nav class="nav-links" aria-label="主导航">
        <button
          v-for="item in pages"
          :key="item.name"
          class="nav-link"
          :class="{ active: item.name === route.name }"
          @click="router.push({ name: item.name })"
        >
          {{ item.label }}
        </button>
      </nav>
      <ThemeToggle />
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import ThemeToggle from "~/components/ThemeToggle.vue";

interface NavPage {
  name: string;
  label: string;
  order: number;
}

const router = useRouter();
const route = useRoute();

/**
 * 导航派生自路由表的 definePageMeta({ order, label })，单一真相源。
 * 新增页面只需在页面内声明 meta，无需改动此组件。
 */
const pages = computed<NavPage[]>(() =>
  router
    .getRoutes()
    .filter((r) => typeof r.meta.order === "number" && typeof r.meta.label === "string")
    .map((r) => ({
      name: String(r.name),
      label: r.meta.label as string,
      order: r.meta.order as number,
    }))
    .sort((a, b) => a.order - b.order)
);
</script>

<style scoped>
/* 极简单行导航：顶部细线分割，active 态用 primary 下划线表达 */
.page-switcher {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.switcher-inner {
  max-width: var(--site-content-max-width);
  margin: 0 auto;
  padding: 0 1rem;
  height: 3.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.nav-links::-webkit-scrollbar {
  display: none;
}

.nav-link {
  position: relative;
  padding: 0.375rem 0.75rem;
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 500;
  font-family: var(--font-sans);
  cursor: pointer;
  white-space: nowrap;
  transition: color var(--motion-duration) var(--motion-ease);
}

.nav-link:hover {
  color: var(--color-text);
}

.nav-link.active {
  color: var(--color-primary);
}

.nav-link.active::after {
  content: "";
  position: absolute;
  left: 0.75rem;
  right: 0.75rem;
  bottom: -1px;
  height: 2px;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
  border-radius: 2px;
}

/* 让下划线贴住导航底部边线 */
.nav-link {
  height: 3.5rem;
  display: inline-flex;
  align-items: center;
}
</style>
