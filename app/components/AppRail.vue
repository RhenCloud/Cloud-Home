<template>
  <aside class="rail">
    <NuxtLink to="/" class="rail-logo" aria-label="回到首页">
      <NuxtImg :src="profile.avatar" alt="" width="36" height="36" />
    </NuxtLink>
    <button
      v-tip="{ text: '搜索（Ctrl K 或 /）', placement: 'right' }"
      type="button"
      class="rail-search"
      aria-label="搜索文章（Ctrl K）"
      aria-haspopup="dialog"
      @click="searchOpen = true"
    >
      <Icon name="lucide:search" />
    </button>

    <nav class="rail-nav" aria-label="主导航">
      <template v-for="item in items" :key="item.label">
        <div v-if="isNavGroup(item)" ref="groupEl" class="rail-group" @keydown="onGroupKeydown">
          <button
            type="button"
            class="rail-item"
            :class="{ 'is-active': isActive(item) }"
            aria-haspopup="menu"
            :aria-expanded="openGroup === item.label"
            @click="toggleGroup(item.label)"
          >
            <Icon :name="item.icon" class="icon" />
            <span>{{ item.label }}</span>
          </button>
          <Transition name="flyout">
            <div
              v-if="openGroup === item.label"
              class="flyout"
              role="menu"
              :aria-label="item.label"
            >
              <NavEntry
                v-for="child in item.children"
                :key="child.label"
                :link="child"
                class="flyout-item"
                role="menuitem"
                @click="openGroup = null"
              />
            </div>
          </Transition>
        </div>
        <NavEntry v-else :link="item" class="rail-item" :stacked="true" />
      </template>
    </nav>

    <div class="rail-spacer" />
    <RailPlayer v-if="music.enable" />
    <div class="rail-divider" />
    <div class="rail-switches">
      <ThemeSwitch />
      <PaletteSwitch />
    </div>
  </aside>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "#imports";
import { useNav, isNavGroup } from "~/composables/use-nav";
import { useSearch } from "~/composables/use-search";
import RailPlayer from "~/components/music/RailPlayer.vue";
import { music, profile } from "~/config";

const { items, isActive } = useNav();
const { open: searchOpen } = useSearch();
const route = useRoute();

const openGroup = ref<string | null>(null);
const groupEl = ref<HTMLElement[]>([]);

const menuItems = (): HTMLElement[] =>
  groupEl.value.flatMap((el) => [...el.querySelectorAll<HTMLElement>('[role="menuitem"]')]);

const toggleGroup = async (label: string): Promise<void> => {
  openGroup.value = openGroup.value === label ? null : label;
  if (openGroup.value) {
    await nextTick();
    menuItems()[0]?.focus();
  }
};

/** 浮层键盘：Esc 关闭并回焦触发按钮，上下键在子项间移动（DESIGN §7.2） */
const onGroupKeydown = (e: KeyboardEvent): void => {
  if (!openGroup.value) return;
  const list = menuItems();
  const idx = list.indexOf(document.activeElement as HTMLElement);
  if (e.key === "Escape") {
    openGroup.value = null;
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>("button")?.focus();
  } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const step = e.key === "ArrowDown" ? 1 : -1;
    list[(idx + step + list.length) % list.length]?.focus();
  }
};

const onPointerDown = (e: PointerEvent): void => {
  if (!openGroup.value) return;
  const target = e.target as Node;
  if (!groupEl.value.some((el) => el.contains(target))) openGroup.value = null;
};

watch(
  () => route.fullPath,
  () => {
    openGroup.value = null;
  }
);

onMounted(() => document.addEventListener("pointerdown", onPointerDown));
onBeforeUnmount(() => document.removeEventListener("pointerdown", onPointerDown));
</script>
