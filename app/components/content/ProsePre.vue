<script setup lang="ts">
import { computed, ref } from "vue";
import { useCopy } from "~/composables/use-copy";

// 覆盖 @nuxtjs/mdc 的 ProsePre（DESIGN §2.3）：顶部 32px 语言栏 + 复制按钮，
// 行号、行高亮（```ts {2,4-5}）、diff / focus 标记（// [!code ++] 等，shiki 输出类名，样式在 prose.css），
// 长代码默认折叠。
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

/** 超过这么多行就默认折叠，只露出前 COLLAPSED_LINES 行 */
const COLLAPSE_OVER = 20;
const COLLAPSED_LINES = 12;

/** 常见语言的图标；没有的用通用代码图标 */
const LANG_ICONS: Record<string, string> = {
  ts: "simple-icons:typescript",
  typescript: "simple-icons:typescript",
  js: "simple-icons:javascript",
  javascript: "simple-icons:javascript",
  vue: "simple-icons:vuedotjs",
  python: "simple-icons:python",
  py: "simple-icons:python",
  json: "simple-icons:json",
  yaml: "simple-icons:yaml",
  yml: "simple-icons:yaml",
  bash: "lucide:terminal",
  sh: "lucide:terminal",
  shell: "lucide:terminal",
  fish: "lucide:terminal",
  powershell: "lucide:terminal",
  nix: "simple-icons:nixos",
  c: "simple-icons:c",
  diff: "lucide:git-compare",
};

const lang = computed(() => props.language?.toLowerCase() ?? "");
const label = computed(() => props.filename || props.language || "text");
const icon = computed(() =>
  props.filename ? "lucide:file-code" : (LANG_ICONS[lang.value] ?? "lucide:code")
);
/** 文件名旁再标一下语言，方便知道是哪种代码 */
const langTag = computed(() => (props.filename && props.language ? props.language : ""));

const lineCount = computed(() => props.code.replace(/\n+$/, "").split("\n").length);
const collapsible = computed(() => lineCount.value > COLLAPSE_OVER);
const expanded = ref(false);
const collapsed = computed(() => collapsible.value && !expanded.value);

const { state, copy } = useCopy();
</script>

<template>
  <div
    class="codeblock"
    :class="{ 'is-collapsed': collapsed }"
    :style="{ '--collapsed-lines': COLLAPSED_LINES }"
  >
    <div class="codeblock-bar">
      <Icon :name="icon" class="codeblock-icon" aria-hidden="true" />
      <span class="codeblock-label">{{ label }}</span>
      <span v-if="langTag" class="codeblock-lang">{{ langTag }}</span>
      <span class="codeblock-status" role="status">
        {{ state === "done" ? "已复制" : state === "fail" ? "复制失败" : "" }}
      </span>
      <button
        v-tip="state === 'done' ? '已复制' : '复制'"
        type="button"
        class="btn btn--ghost btn--icon"
        :aria-label="`复制代码：${label}`"
        @click="copy(props.code)"
      >
        <Icon :name="state === 'done' ? 'lucide:check' : 'lucide:copy'" aria-hidden="true" />
      </button>
    </div>
    <pre :class="props.class"><slot /></pre>
    <button
      v-if="collapsible"
      type="button"
      class="codeblock-toggle"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <Icon :name="expanded ? 'lucide:chevrons-up' : 'lucide:chevrons-down'" aria-hidden="true" />
      {{ expanded ? "收起" : `展开全部 ${lineCount} 行` }}
    </button>
  </div>
</template>
