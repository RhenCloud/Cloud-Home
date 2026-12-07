/**
 * 站点字体子集：Maple Mono CN 里只保留站内会出现的字，每个字重一个文件。
 *
 * 为什么：完整字体按 unicode-range 切成两百多个分片（public/fonts/maple），首页要用几十片，
 * 浏览器每用一个新分片都有一次性开销，加上逐片重排，手机上切换字体会卡 1–2 秒、TBT 很高。
 * 子集把首页用到的字收进一个文件（约 270KB/字重，比首页原来下载的分片总量还小），
 * 字体栈里排在分片前面；子集里没有的字（评论、正在听的歌名等动态内容）仍由分片按需兜底。
 *
 * 字从哪来：content 下的全部 Markdown、app / server 源码里的全部字符，
 * 外加可见 ASCII、常用中文标点与日文假名（歌名常见）。
 *
 * 源字体：Maple Mono NF CN 的 Regular / Bold TTF，按顺序查找
 *   1. 环境变量 MAPLE_FONT_DIR 指向的目录
 *   2. design/mockup/fonts（本地设计稿目录，不入库）
 *   3. 系统已安装的字体（fc-list）
 * 找不到（如 Cloudflare 构建机）时沿用仓库里已提交的子集，不让构建失败；
 * 新文章里的新字暂由分片兜底，下次在本地构建时会自动补进子集。
 *
 * 用法：bun run site-font（package.json 的 prebuild / predev 已挂上）
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import subsetFont from "subset-font";

const ROOT = join(import.meta.dirname, "..");
const OUT_DIR = join(ROOT, "public/fonts/maple-site");
const WEIGHTS = [
  { weight: "400", style: "Regular" },
  { weight: "700", style: "Bold" },
] as const;

function walk(dir: string, ext: RegExp, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, ext, out);
    else if (ext.test(e.name)) out.push(p);
  }
  return out;
}

/** 站内可能出现的全部字符 */
function collectChars(): string {
  const files = [
    ...walk(join(ROOT, "content"), /\.md$/),
    ...walk(join(ROOT, "app"), /\.(vue|ts)$/),
    ...walk(join(ROOT, "server"), /\.ts$/),
  ];
  let text = files.map((f) => readFileSync(f, "utf8")).join("");
  for (let c = 0x20; c < 0x7f; c++) text += String.fromCharCode(c);
  for (let c = 0x3040; c <= 0x30ff; c++) text += String.fromCodePoint(c); // 平假名、片假名
  text += "，。、：；！？「」『』（）《》〈〉【】·…—–“”‘’～　";
  return [...new Set(text)].filter((c) => c >= " ").join("");
}

/** 按顺序找 Regular / Bold 源字体，找不到返回 null */
function findSource(style: string): string | null {
  const name = `MapleMono-NF-CN-${style}.ttf`;
  const dirs = [process.env.MAPLE_FONT_DIR, join(ROOT, "design/mockup/fonts")].filter(
    (d): d is string => Boolean(d)
  );
  for (const dir of dirs) {
    if (existsSync(join(dir, name))) return join(dir, name);
  }
  try {
    const list = execFileSync("fc-list", [":", "file"], { encoding: "utf8" });
    const hit = list.split("\n").find((line) => line.includes(`/${name}`));
    if (hit) return hit.replace(/:\s*$/, "").trim();
  } catch {
    // 没有 fontconfig
  }
  return null;
}

async function main(): Promise<void> {
  const chars = collectChars();
  mkdirSync(OUT_DIR, { recursive: true });
  for (const { weight, style } of WEIGHTS) {
    const out = join(OUT_DIR, `${weight}.woff2`);
    const src = findSource(style);
    if (!src) {
      if (!existsSync(out)) throw new Error(`[site-font] 找不到 Maple Mono NF CN ${style} 源字体`);
      console.warn(`[site-font] 找不到 ${style} 源字体，沿用已提交的 ${weight}.woff2`);
      continue;
    }
    const font = readFileSync(src);
    const subset = await subsetFont(font, chars, { targetFormat: "woff2" });
    const prev = existsSync(out) ? readFileSync(out) : null;
    if (!prev || !prev.equals(subset)) writeFileSync(out, subset);
    console.log(
      `[site-font] ${weight}：${[...chars].length} 个字符 → ${(subset.length / 1024).toFixed(0)} KB`
    );
  }
}

await main();
