/**
 * 把 Nuxt Content v3 的 minimark 正文转成「阅读器友好」的朴素 HTML，供 RSS 全文输出。
 * - 代码块不要 shiki 的一堆 span：直接用 props.code 输出 <pre><code>
 * - 只保留语义标签与少量属性（href / src / alt / title），站内相对链接补成绝对地址
 * - style / script 与未知组件（如 GithubCard）丢弃标签、保留文字
 */

type Node = string | [string, Record<string, unknown>, ...Node[]];

const ALLOWED = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "blockquote",
  "hr",
  "br",
  "a",
  "strong",
  "em",
  "b",
  "i",
  "del",
  "s",
  "code",
  "pre",
  "img",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "sup",
  "sub",
  "kbd",
  "mark",
]);
const VOID = new Set(["img", "hr", "br"]);
const DROP = new Set(["style", "script"]);
const ATTRS: Record<string, string[]> = { a: ["href", "title"], img: ["src", "alt", "title"] };

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function absolute(url: string, base: string): string {
  if (/^(https?:|mailto:|#)/.test(url)) return url;
  try {
    return new URL(url, base).href;
  } catch {
    return url;
  }
}

function render(node: Node, base: string): string {
  if (typeof node === "string") return esc(node);
  if (!Array.isArray(node)) return "";
  const [tag, props = {}, ...children] = node;
  if (DROP.has(tag)) return "";

  if (tag === "pre") {
    const code = typeof props.code === "string" ? props.code : "";
    const lang = typeof props.language === "string" ? props.language : "";
    const cls = lang ? ` class="language-${esc(lang)}"` : "";
    return `<pre><code${cls}>${esc(code.replace(/\n$/, ""))}</code></pre>`;
  }

  const inner = children.map((c) => render(c, base)).join("");
  if (!ALLOWED.has(tag)) return inner;

  const attrs = (ATTRS[tag] ?? [])
    .filter((k) => typeof props[k] === "string")
    .map((k) => {
      const v = props[k] as string;
      return ` ${k}="${esc(k === "href" || k === "src" ? absolute(v, base) : v)}"`;
    })
    .join("");
  return VOID.has(tag) ? `<${tag}${attrs} />` : `<${tag}${attrs}>${inner}</${tag}>`;
}

export function minimarkToHtml(body: unknown, base: string): string {
  const value =
    body && typeof body === "object" && "value" in body ? (body as { value: unknown }).value : [];
  return Array.isArray(value) ? (value as Node[]).map((n) => render(n, base)).join("\n") : "";
}
