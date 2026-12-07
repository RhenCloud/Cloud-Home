<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * 回到顶部：滚过一屏后出现在右下角（移动端在底部标签栏上方）。
 * 桌面文章页的目录卡片里也有「顶部」按钮，那只在宽屏侧栏里看得到，这里覆盖所有页面与屏宽。
 */
const visible = ref(false);
let frame = 0;

function measure(): void {
  frame = 0;
  visible.value = window.scrollY > window.innerHeight;
}

function onScroll(): void {
  if (!frame) frame = requestAnimationFrame(measure);
}

function toTop(): void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  // 焦点回到正文开头，键盘用户不会停在页面底部
  document.getElementById("main")?.focus({ preventScroll: true });
}

onMounted(() => {
  measure();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  window.removeEventListener("scroll", onScroll);
});
</script>

<template>
  <Transition name="to-top">
    <button
      v-show="visible"
      v-tip="{ text: '回到顶部', placement: 'top' }"
      type="button"
      class="to-top"
      aria-label="回到顶部"
      @click="toTop"
    >
      <Icon name="lucide:arrow-up" aria-hidden="true" />
    </button>
  </Transition>
</template>

<style scoped>
.to-top {
  position: fixed;
  right: var(--sp-6);
  bottom: var(--sp-6);
  z-index: 25;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  border-radius: var(--radius-full);
  background: var(--surface);
  color: var(--text-2);
  font-size: 18px;
  cursor: pointer;
  box-shadow: var(--shadow-float);
  transition:
    color var(--dur) var(--ease),
    border-color var(--dur) var(--ease),
    transform var(--dur) var(--ease);
}

.to-top:hover {
  color: var(--primary);
  border-color: color-mix(in oklch, var(--primary) 40%, var(--line));
  transform: translateY(-2px);
}

.to-top:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.to-top-enter-active,
.to-top-leave-active {
  transition:
    opacity 200ms var(--ease),
    transform 200ms var(--ease);
}

.to-top-enter-from,
.to-top-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

/* 移动端：放在底部标签栏上方 */
@media (max-width: 899px) {
  .to-top {
    right: var(--sp-4);
    bottom: calc(64px + env(safe-area-inset-bottom) + var(--sp-4));
  }
}

@media print {
  .to-top {
    display: none;
  }
}
</style>
