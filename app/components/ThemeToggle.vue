<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="isDark ? '切换到亮色主题' : '切换到暗色主题'"
    :title="isDark ? '切换到亮色主题' : '切换到暗色主题'"
    @click="toggle"
  >
    <Icon :name="isDark ? 'lucide:sun' : 'lucide:moon'" width="16" height="16" />
  </button>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";

/**
 * 主题切换：读写 <html data-theme>，localStorage 持久化。
 * SSR 首帧与客户端一致渲染暗色图标，挂载后校正实际状态，
 * data-theme 本身已由 head 内联脚本在首帧前设置（无闪烁）。
 */
const isDark = ref(true);

onMounted(() => {
  isDark.value = document.documentElement.dataset["theme"] !== "light";
});

const toggle = () => {
  isDark.value = !isDark.value;
  const theme = isDark.value ? "dark" : "light";
  document.documentElement.dataset["theme"] = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // 隐私模式等场景下静默降级
  }
};
</script>

<style scoped>
.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    color var(--motion-duration) var(--motion-ease),
    border-color var(--motion-duration) var(--motion-ease);
}

.theme-toggle:hover {
  color: var(--color-text);
  border-color: var(--color-border);
}
</style>
