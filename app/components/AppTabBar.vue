<template>
  <nav class="tabbar" aria-label="主导航">
    <NavEntry
      v-for="item in tabItems"
      :key="item.label"
      :link="item"
      class="rail-item"
      :stacked="true"
    />
    <button
      ref="moreBtn"
      type="button"
      class="rail-item"
      :class="{ 'is-active': moreActive }"
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="open = true"
    >
      <Icon name="lucide:ellipsis" class="icon" />
      <span>更多</span>
    </button>
  </nav>
  <MoreSheet v-model:open="open" :return-focus="moreBtn" />
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useNav } from "~/composables/use-nav";

const { tabItems, overflowLinks, groups, isActive } = useNav();

const open = ref(false);
const moreBtn = ref<HTMLButtonElement | null>(null);

/** 当前页落在「更多」里的任一项时，「更多」本身显示选中态 */
const moreActive = computed(
  () => overflowLinks.some((l) => isActive(l)) || groups.some((g) => isActive(g))
);
</script>
