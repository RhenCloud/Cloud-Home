<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";

// 覆盖 @nuxtjs/mdc 的 ProsePre：顶部 32px 语言栏 + 复制按钮（DESIGN §2.3）
const props = withDefaults(
  defineProps<{
    code?: string;
    language?: string | null;
    filename?: string | null;
    highlights?: number[];
    meta?: string | null;
    class?: string | null;
  }>(),
  { code: "", language: null, filename: null, highlights: () => [], meta: null, class: null }
);

const label = computed(() => props.filename || props.language || "text");
const state = ref<"idle" | "done" | "fail">("idle");
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(props.code);
    state.value = "done";
  } catch {
    state.value = "fail";
  }
  clearTimeout(timer);
  timer = setTimeout(() => (state.value = "idle"), 2000);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="codeblock">
    <div class="codeblock-bar">
      <span>{{ label }}</span>
      <span class="codeblock-status" role="status">
        {{ state === "done" ? "已复制" : state === "fail" ? "复制失败" : "" }}
      </span>
      <button
        type="button"
        class="btn btn--ghost btn--icon"
        :aria-label="`复制代码：${label}`"
        @click="copy"
      >
        <Icon :name="state === 'done' ? 'lucide:check' : 'lucide:copy'" aria-hidden="true" />
      </button>
    </div>
    <pre :class="props.class"><slot /></pre>
  </div>
</template>
