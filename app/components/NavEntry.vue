<template>
  <a v-if="link.href" :href="link.href" target="_blank" rel="noopener">
    <Icon :name="link.icon" class="icon" />
    <span>{{ link.label }}</span>
    <Icon v-if="!stacked" name="lucide:arrow-up-right" class="ext" aria-label="（外部链接）" />
  </a>
  <NuxtLink v-else :to="link.to" :aria-current="isActive(link) ? 'page' : undefined">
    <Icon :name="link.icon" class="icon" />
    <span>{{ link.label }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
import { useNav } from "~/composables/use-nav";
import type { NavLink } from "~/types/site";

/** 单个导航链接：站内 NuxtLink + aria-current；站外新窗口 + ↗ 标记（DESIGN §7.1）。 */
const { link, stacked = false } = defineProps<{
  link: NavLink;
  /** rail / 标签栏 / 面板网格这类图标在上的竖排项，不显示外链箭头 */
  stacked?: boolean;
}>();

const { isActive } = useNav();
</script>
