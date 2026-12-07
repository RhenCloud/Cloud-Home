/**
 * OG 分享图字体子集：只保留分享图里会出现的字。
 *
 * 为什么：nuxt-og-image 用 takumi（wasm）渲染，完整 Noto Sans SC 有 10MB+，
 * 每张图都要把整套字体塞进 wasm 内存，Cloudflare Pages 构建机（约 8GB）会被 OOM 杀掉。
 * 子集只有几百 KB，构建内存与速度都恢复正常。
 *
 * 字从哪来：文章 frontmatter 的 title / description / categories、页面 usePageSeo 的标题与描述、
 * 站点配置（名称、签名、描述）、OG 模板里的固定文字，外加 ASCII 与常用中文标点。
 * 新写文章后重新构建即可（prebuild 自动跑）；动态生成的字（如标签名）也来自 frontmatter。
 *
 * 用法：bun scripts/og-font.ts（package.json 的 prebuild / predev 已挂上）
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import subsetFont from "subset-font";

const ROOT = join(import.meta.dirname, "..");
const OUT_DIR = join(ROOT, "public/fonts/og");
const OUT = join(OUT_DIR, "Noto Sans SC OG-400.ttf");
const CACHE = join(ROOT, "node_modules/.cache/og-font/NotoSansSC-400.ttf");
// Google Fonts 对旧 UA 返回整份 TTF（新 UA 返回按 unicode-range 切片的 woff2）
const CSS_URL = "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400";

async function sourceFont(): Promise<Buffer> {
  if (existsSync(CACHE)) return readFileSync(CACHE);
  const css = await (await fetch(CSS_URL, { headers: { "User-Agent": "Mozilla/4.0" } })).text();
  const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
  if (!url) throw new Error("og-font: 没能从 Google Fonts 拿到 Noto Sans SC 的 TTF 地址");
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  mkdirSync(join(CACHE, ".."), { recursive: true });
  writeFileSync(CACHE, buf);
  return buf;
}

function walk(dir: string, ext: RegExp, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, ext, out);
    else if (ext.test(e.name)) out.push(p);
  }
  return out;
}

/** 收集分享图可能出现的文字：frontmatter 头部 + 页面 / 配置 / 模板源码里的字符串字面量 */
function collectText(): string {
  const parts: string[] = [];
  for (const md of walk(join(ROOT, "content"), /\.md$/)) {
    const fm = readFileSync(md, "utf8").match(/^---\n([\s\S]*?)\n---/)?.[1];
    if (fm) parts.push(fm);
  }
  const sources = [
    ...walk(join(ROOT, "app/pages"), /\.vue$/),
    ...walk(join(ROOT, "app/config"), /\.ts$/),
    ...walk(join(ROOT, "app/components/OgImage"), /\.vue$/),
    join(ROOT, "app/components/blog/TermListing.vue"),
    join(ROOT, "app/utils/taxonomy.ts"),
    join(ROOT, "app/composables/use-page-seo.ts"),
    join(ROOT, "app/app.vue"),
  ];
  for (const f of sources) if (existsSync(f)) parts.push(readFileSync(f, "utf8"));

  // 基础字符：可见 ASCII、数字、常用中文标点与「约 N 分钟」「N 篇文章」等拼出来的字
  let ascii = "";
  for (let c = 0x20; c < 0x7f; c++) ascii += String.fromCharCode(c);
  parts.push(ascii, "，。、：；！？「」『』（）《》·…—–“”‘’ 　", "博客约分钟篇文章标签分类下的");
  return parts.join("");
}

async function main(): Promise<void> {
  const text = collectText();
  const chars = [...new Set(text)].join("");
  const font = await sourceFont();
  const subset = await subsetFont(font, chars, { targetFormat: "truetype" });
  mkdirSync(OUT_DIR, { recursive: true });
  const prev = existsSync(OUT) ? readFileSync(OUT) : null;
  if (!prev || !prev.equals(subset)) writeFileSync(OUT, subset);
  console.log(
    `[og-font] ${[...chars].length} 个字符 → ${(subset.length / 1024).toFixed(0)} KB（原 ${(font.length / 1048576).toFixed(1)} MB）`
  );
}

// 下载失败（构建机无外网等）时不让构建失败：仓库里已提交的子集继续可用，只是可能缺新文章里的生僻字
await main().catch((err: unknown) => {
  if (existsSync(OUT)) {
    console.warn(`[og-font] 生成子集失败，沿用已提交的 ${OUT}：`, err);
    return;
  }
  throw err;
});
