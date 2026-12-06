<template>
  <div class="columns" :class="{ 'columns--single': !slots.aside }">
    <div class="stack">
      <slot />
    </div>
    <aside v-if="slots.aside" class="aside" :aria-label="asideLabel">
      <slot name="aside" />
    </aside>
  </div>
</template>

<script setup lang="ts">
/**
 * aside 布局的正文 + 侧栏两列（DESIGN §6.2）。
 * 不提供 #aside 插槽时退化为单列（最大宽度 760px）。
 */
const { asideLabel = "侧栏" } = defineProps<{ asideLabel?: string }>();
const slots = defineSlots<{ default(): unknown; aside?(): unknown }>();
</script>
