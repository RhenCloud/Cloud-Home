<template>
  <Teleport to="body">
    <Transition name="scrim">
      <div v-if="open" class="sheet-scrim" aria-hidden="true" @click="close" />
    </Transition>
    <Transition name="sheet" @after-enter="focusFirst">
      <div
        v-if="open"
        ref="panel"
        class="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="更多"
        tabindex="-1"
        :style="dragStyle"
        @keydown="onKeydown"
      >
        <button
          type="button"
          class="sheet-handle"
          aria-label="关闭"
          @click="close"
          @pointerdown="onDragStart"
        />

        <button type="button" class="sheet-search" @click="openSearch">
          <Icon name="lucide:search" />搜索文章…
        </button>

        <div v-if="overflowLinks.length" class="sheet-grid">
          <NavEntry
            v-for="link in overflowLinks"
            :key="link.label"
            :link="link"
            :stacked="true"
            @click="close"
          />
        </div>

        <template v-for="group in groups" :key="group.label">
          <h2 class="sheet-title">{{ group.label }}</h2>
          <div class="sheet-grid">
            <NavEntry
              v-for="link in group.children"
              :key="link.label"
              :link="link"
              :stacked="true"
              @click="close"
            />
          </div>
        </template>

        <template v-if="music.enable">
          <h2 class="sheet-title">音乐</h2>
          <MusicPanel class="sheet-music" />
        </template>

        <h2 class="sheet-title">外观</h2>
        <div class="sheet-switches">
          <ThemeSwitch :show-label="true" />
          <PaletteSwitch :show-label="true" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute } from "#imports";
import MusicPanel from "~/components/music/MusicPanel.vue";
import { useNav } from "~/composables/use-nav";
import { useSearch } from "~/composables/use-search";
import { music } from "~/config";

/**
 * 手机端「更多」底部面板（DESIGN §7.3）：
 * 遮罩、Esc / 下滑关闭、打开时锁滚动并捕获焦点，关闭后回焦触发按钮。
 */
const { returnFocus = null } = defineProps<{ returnFocus?: HTMLElement | null }>();
const open = defineModel<boolean>("open", { required: true });

const { overflowLinks, groups } = useNav();
const route = useRoute();
const panel = ref<HTMLElement | null>(null);

const close = (): void => {
  open.value = false;
};

const search = useSearch();
/** 先收起面板（恢复滚动与焦点），再打开搜索框 */
const openSearch = (): void => {
  close();
  setTimeout(() => (search.open.value = true), 0);
};

const focusables = (): HTMLElement[] =>
  panel.value
    ? [...panel.value.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")]
    : [];

const focusFirst = (): void => {
  focusables()[1]?.focus(); // [0] 是拖拽把手，跳过
};

const onKeydown = (e: KeyboardEvent): void => {
  if (e.key === "Escape") {
    close();
    return;
  }
  if (e.key !== "Tab") return;
  const list = focusables();
  const first = list[0];
  const last = list[list.length - 1];
  if (!first || !last) return;
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
};

/* 下滑关闭：拖动把手超过 80px 即关闭，否则回弹 */
const dragY = ref(0);
const dragStyle = computed(() =>
  dragY.value > 0 ? { transform: `translateY(${dragY.value}px)`, transition: "none" } : undefined
);

const onDragStart = (e: PointerEvent): void => {
  const startY = e.clientY;
  const onMove = (ev: PointerEvent): void => {
    dragY.value = Math.max(0, ev.clientY - startY);
  };
  const onUp = (): void => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    if (dragY.value > 80) close();
    dragY.value = 0;
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
};

const setScrollLock = (locked: boolean): void => {
  document.documentElement.style.overflow = locked ? "hidden" : "";
};

watch(open, (v) => {
  setScrollLock(v);
  if (!v) returnFocus?.focus();
});

watch(
  () => route.fullPath,
  () => close()
);

onBeforeUnmount(() => setScrollLock(false));
</script>
