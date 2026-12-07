<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { navigateTo, useRoute } from "#imports";
import { useSearch, type SearchHit } from "~/composables/use-search";

/**
 * 站内搜索（⌘K / Ctrl+K / 「/」打开）：原生 dialog，↑↓ 选择、Enter 打开、Esc 关闭。
 * 只搜已发布文章：标题、标签、分类、描述、正文。
 */
const { open, status, results, ensureIndex, search } = useSearch();
const route = useRoute();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const input = useTemplateRef<HTMLInputElement>("input");
const query = ref("");
const active = ref(0);
let returnFocus: HTMLElement | null = null;

const isMac = ref(false);
const shortcut = computed(() => (isMac.value ? "⌘K" : "Ctrl K"));

watch(open, async (v) => {
  if (v) {
    returnFocus = document.activeElement as HTMLElement | null;
    dialog.value?.showModal();
    await nextTick();
    input.value?.focus();
    input.value?.select();
    await ensureIndex();
    search(query.value);
  } else {
    dialog.value?.close();
    returnFocus?.focus();
  }
});

watch(query, (q) => {
  search(q);
  active.value = 0;
});

watch(
  () => route.fullPath,
  () => (open.value = false)
);

function go(hit: SearchHit | undefined): void {
  if (!hit) return;
  open.value = false;
  void navigateTo(hit.doc.path);
}

function onKeydown(e: KeyboardEvent): void {
  const n = results.value.length;
  // 搜索框有内容时，浏览器默认的 Esc 只清空文字、不关闭对话框；这里统一为直接关闭
  if (e.key === "Escape") {
    e.preventDefault();
    open.value = false;
    return;
  }
  if (e.key === "ArrowDown" && n) {
    e.preventDefault();
    active.value = (active.value + 1) % n;
  } else if (e.key === "ArrowUp" && n) {
    e.preventDefault();
    active.value = (active.value - 1 + n) % n;
  } else if (e.key === "Enter") {
    e.preventDefault();
    go(results.value[active.value]);
  }
}

watch(active, async (i) => {
  await nextTick();
  document.getElementById(`search-opt-${i}`)?.scrollIntoView({ block: "nearest" });
});

/** 全局快捷键：⌘K / Ctrl+K 任何时候；「/」只在没有聚焦输入框时 */
function onGlobalKey(e: KeyboardEvent): void {
  const t = e.target as HTMLElement | null;
  const typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
  if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    open.value = !open.value;
  } else if (e.key === "/" && !typing && !open.value) {
    e.preventDefault();
    open.value = true;
  }
}

/** 把片段按高亮区间切开，模板里逐段渲染（不用 v-html） */
function pieces(hit: SearchHit): { text: string; mark: boolean }[] {
  const out: { text: string; mark: boolean }[] = [];
  let at = 0;
  for (const [s, e] of hit.marks) {
    if (s > at) out.push({ text: hit.snippet.slice(at, s), mark: false });
    out.push({ text: hit.snippet.slice(Math.max(s, at), e), mark: true });
    at = Math.max(at, e);
  }
  out.push({ text: hit.snippet.slice(at), mark: false });
  return out.filter((p) => p.text);
}

onMounted(() => {
  isMac.value = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  document.addEventListener("keydown", onGlobalKey);
});
onBeforeUnmount(() => document.removeEventListener("keydown", onGlobalKey));

defineExpose({ shortcut });
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="search-dialog"
      aria-label="搜索文章"
      @close="open = false"
      @click.self="open = false"
    >
      <div class="search-panel">
        <div class="search-field">
          <Icon name="lucide:search" class="icon" aria-hidden="true" />
          <input
            ref="input"
            v-model="query"
            type="text"
            inputmode="search"
            enterkeyhint="search"
            placeholder="搜索文章：标题、标签、正文…"
            autocomplete="off"
            spellcheck="false"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-autocomplete="list"
            :aria-activedescendant="results.length ? `search-opt-${active}` : undefined"
            @keydown="onKeydown"
          />
          <kbd class="search-esc">Esc</kbd>
        </div>

        <div class="search-body">
          <p v-if="status === 'loading'" class="search-tip">正在加载索引…</p>
          <p v-else-if="status === 'error'" class="search-tip">
            <Icon name="lucide:cloud-off" aria-hidden="true" />索引加载失败，稍后再试
          </p>
          <p v-else-if="!query.trim()" class="search-tip">
            输入关键词开始搜索，<kbd>↑</kbd><kbd>↓</kbd> 选择，<kbd>Enter</kbd> 打开
          </p>
          <p v-else-if="!results.length" class="search-tip">
            <Icon name="lucide:cloud" aria-hidden="true" />没有找到「{{ query.trim() }}」相关的文章
          </p>
          <ul
            v-else
            id="search-results"
            class="search-results"
            role="listbox"
            aria-label="搜索结果"
          >
            <li
              v-for="(hit, i) in results"
              :id="`search-opt-${i}`"
              :key="hit.doc.path"
              role="option"
              :aria-selected="i === active"
              @mousemove="active = i"
              @click="go(hit)"
            >
              <div class="hit-head">
                <span class="hit-title">{{ hit.doc.title }}</span>
                <time class="mono-num" :datetime="hit.doc.date">{{ hit.doc.date }}</time>
              </div>
              <p v-if="hit.snippet" class="hit-snippet">
                <template v-for="(p, j) in pieces(hit)" :key="j">
                  <mark v-if="p.mark">{{ p.text }}</mark>
                  <template v-else>{{ p.text }}</template>
                </template>
              </p>
              <div v-if="hit.doc.tags.length" class="hit-tags">
                <span v-for="t in hit.doc.tags.slice(0, 4)" :key="t" class="tag">{{ t }}</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>
