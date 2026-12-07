/** 文章正文统计与目录整理。正文是 Nuxt Content v3 的 minimark 树：节点为字符串或 [tag, props, ...children]。 */

export type ReadingStats = {
  /** 汉字数 + 西文单词数 */
  words: number;
  minutes: number;
};

export type TocLink = {
  id: string;
  text: string;
  depth: number;
  children?: TocLink[];
};

export type TocItem = {
  id: string;
  text: string;
  sub: boolean;
};

// 代码块不计入字数，避免长配置文件把阅读时长撑大
const SKIP_TAGS = new Set(["pre", "style", "script"]);
const CJK = /[\u3400-\u9fff\uf900-\ufaff]/g;
const LATIN_WORD = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

function collectText(node: unknown, out: string[]): void {
  if (typeof node === "string") {
    out.push(node);
    return;
  }
  if (!Array.isArray(node)) return;
  const [tag] = node;
  if (typeof tag === "string" && SKIP_TAGS.has(tag)) return;
  for (const child of node.slice(2)) collectText(child, out);
}

/** 正文纯文本（跳过代码块），供字数统计、搜索索引与 RSS 摘要使用。 */
export function plainText(body: unknown): string {
  const value =
    body && typeof body === "object" && "value" in body ? (body as { value: unknown }).value : [];
  const parts: string[] = [];
  if (Array.isArray(value)) for (const node of value) collectText(node, parts);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function readingStats(body: unknown): ReadingStats {
  const text = plainText(body);

  const cjk = text.match(CJK)?.length ?? 0;
  const latin = text.replace(CJK, " ").match(LATIN_WORD)?.length ?? 0;
  // 中文约 400 字/分钟，英文约 200 词/分钟
  const minutes = Math.max(1, Math.round(cjk / 400 + latin / 200));
  return { words: cjk + latin, minutes };
}

/** 把 h2 + 其下 h3 摊平成一维列表，供目录与滚动监听使用。 */
export function flattenToc(links: readonly TocLink[]): TocItem[] {
  return links.flatMap((link) => [
    { id: link.id, text: link.text, sub: false },
    ...(link.children ?? []).map((child) => ({ id: child.id, text: child.text, sub: true })),
  ]);
}
