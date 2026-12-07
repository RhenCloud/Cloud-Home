import { ref, shallowRef } from "vue";
import type { SearchDoc } from "~/types/api";

type FuseResult = import("fuse.js").FuseResult<SearchDoc>;
type FuseInstance = import("fuse.js").default<SearchDoc>;

export type SearchHit = {
  doc: SearchDoc;
  /** 正文里命中位置附近的片段；没有正文命中时为描述 */
  snippet: string;
  /** snippet 中需要高亮的 [start, end) 区间 */
  marks: [number, number][];
};

/** 全站唯一的搜索面板开关（rail、更多面板、快捷键共用） */
const open = ref(false);

let fuse: FuseInstance | null = null;
let loading: Promise<void> | null = null;
const status = ref<"idle" | "loading" | "ready" | "error">("idle");
const results = shallowRef<SearchHit[]>([]);

const SNIPPET = 80;

/** 首次打开时才下载索引与 fuse.js（约 7KB gzip）；中文按字符模糊匹配 */
function ensureIndex(): Promise<void> {
  if (loading) return loading;
  status.value = "loading";
  loading = Promise.all([import("fuse.js"), $fetch<SearchDoc[]>("/search.json")])
    .then(([{ default: Fuse }, docs]) => {
      fuse = new Fuse(docs, {
        keys: [
          { name: "title", weight: 3 },
          { name: "tags", weight: 2 },
          { name: "category", weight: 1.5 },
          { name: "description", weight: 1.5 },
          { name: "body", weight: 1 },
        ],
        ignoreLocation: true,
        minMatchCharLength: 1,
        threshold: 0.3,
      });
      status.value = "ready";
    })
    .catch(() => {
      status.value = "error";
      loading = null;
    });
  return loading;
}

/** 查询拆成词：空白分隔，去重，忽略大小写 */
const termsOf = (q: string): string[] => [
  ...new Set(
    q
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 0)
  ),
];

/** 在文本里找所有词的精确出现位置（不区分大小写），合并重叠区间 */
function findMarks(text: string, terms: string[]): [number, number][] {
  const lower = text.toLowerCase();
  const found: [number, number][] = [];
  for (const t of terms) {
    for (let i = lower.indexOf(t); i >= 0; i = lower.indexOf(t, i + t.length)) {
      found.push([i, i + t.length]);
    }
  }
  found.sort((x, y) => x[0] - y[0]);
  const merged: [number, number][] = [];
  for (const m of found) {
    const last = merged[merged.length - 1];
    if (last && m[0] <= last[1]) last[1] = Math.max(last[1], m[1]);
    else merged.push([m[0], m[1]]);
  }
  return merged;
}

/**
 * 摘要：以正文里第一个精确命中为中心截一段并高亮；
 * 只有模糊命中（错字等）时退回描述，不高亮零散字符。
 */
function toHit(r: FuseResult, terms: string[]): SearchHit {
  const doc = r.item;
  const first = findMarks(doc.body, terms)[0];
  if (!first) {
    return { doc, snippet: doc.description, marks: findMarks(doc.description, terms) };
  }
  const from = Math.max(0, first[0] - Math.floor(SNIPPET / 3));
  const to = Math.min(doc.body.length, from + SNIPPET);
  const snippet =
    (from > 0 ? "…" : "") + doc.body.slice(from, to) + (to < doc.body.length ? "…" : "");
  return { doc, snippet, marks: findMarks(snippet, terms) };
}

function search(query: string): void {
  const q = query.trim();
  if (!q || !fuse) {
    results.value = [];
    return;
  }
  const terms = termsOf(q);
  results.value = fuse.search(q, { limit: 8 }).map((r) => toHit(r, terms));
}

export function useSearch(): {
  open: typeof open;
  status: typeof status;
  results: typeof results;
  ensureIndex: () => Promise<void>;
  search: (q: string) => void;
} {
  return { open, status, results, ensureIndex, search };
}
