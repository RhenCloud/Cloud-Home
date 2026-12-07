import { defineNuxtPlugin } from "#app";
import { SITE_FONT_FILES } from "~/utils/site-font-files";

/**
 * Maple Mono CN 字体：站点子集优先，分片兜底，一次性启用。
 *
 * 1. 站点子集（public/fonts/maple-site，scripts/site-font.ts 构建时生成，文件名带哈希、见 utils/site-font-files.ts）：
 *    站内源码与文章里出现过的全部字，每个字重一个文件、约 310KB。字体栈里排第一（"Maple Site"）。
 * 2. 分片（public/fonts/maple/*，cn-font-split 切的两百多片）：只给子集里没有的字兜底，
 *    比如评论、正在听的歌名这类动态内容，按需加载。
 *    以前首页要几十个分片，浏览器每用一个新分片都有一次性开销，切换字体那一帧在手机上要卡 1–2 秒；
 *    现在首页的字都在子集里，只有两个字体文件。
 *
 * 加载方式：
 * - 分片清单来自 media=print 引入的 result.css（规则不生效，只读），这里转成 JS 的 FontFace。
 * - 会话内首次访问时，head 内联脚本在首帧前给 html 加 .fonts-loading（此时用系统等宽字体）。
 *   等页面 load（图片到齐）后再下载两个子集文件：手机上不和首屏大图抢带宽。下载期间字体没加入页面，
 *   不触发重排；到齐后在同一个任务里把子集与分片清单一起加入 document.fonts、移除 .fonts-loading，
 *   整页只重排一次（只有两个字体文件，这次重排很便宜）。
 * - 等 load 最多 3s，下载最多再等 2.5s，超时直接启用。同一会话后续页面字体已在缓存里，直接启用。
 */
const SHARD_FAMILY = "Maple Mono CN";
const SITE_FAMILY = "Maple Site";
const SITE_FILES = [
  ["400", SITE_FONT_FILES.regular],
  ["700", SITE_FONT_FILES.bold],
] as const;
const LOAD_TIMEOUT_MS = 2500;
const WAIT_PAGE_LOAD_MS = 3000;

/** 页面 load（图片等都到齐）或等到上限，哪个先到算哪个 */
function afterPageLoad(): Promise<void> {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    window.addEventListener("load", () => resolve(), { once: true });
    setTimeout(resolve, WAIT_PAGE_LOAD_MS);
  });
}

/** 等 media=print 的 result.css 下载完（只读规则，不让它生效） */
function sheetOf(link: HTMLLinkElement): Promise<CSSStyleSheet | null> {
  if (link.sheet) return Promise.resolve(link.sheet);
  return new Promise((resolve) => {
    link.addEventListener("load", () => resolve(link.sheet), { once: true });
    link.addEventListener("error", () => resolve(null), { once: true });
  });
}

/** 把 result.css 里的 @font-face 规则转成（尚未加入页面的）FontFace */
async function readShards(): Promise<FontFace[]> {
  const links = [...document.querySelectorAll<HTMLLinkElement>("link[data-maple]")];
  const sheets = await Promise.all(links.map(sheetOf));
  const out: FontFace[] = [];
  sheets.forEach((sheet, i) => {
    const base = links[i]?.href ?? location.href;
    for (const rule of sheet ? [...sheet.cssRules] : []) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const s = rule.style;
      // FontFace 构造参数里的相对地址按页面地址解析，这里先按样式表地址转成绝对地址
      const src = s
        .getPropertyValue("src")
        .replace(
          /url\((["']?)([^"')]+)\1\)/g,
          (_m, _q, u: string) => `url("${new URL(u, base).href}")`
        );
      out.push(
        new FontFace(SHARD_FAMILY, src, {
          weight: s.getPropertyValue("font-weight") || "400",
          style: s.getPropertyValue("font-style") || "normal",
          unicodeRange: s.getPropertyValue("unicode-range") || "U+0-10FFFF",
          display: "swap",
        })
      );
    }
  });
  return out;
}

export default defineNuxtPlugin(() => {
  const root = document.documentElement;
  const waiting = root.classList.contains("fonts-loading");
  const site = SITE_FILES.map(
    ([weight, url]) =>
      new FontFace(SITE_FAMILY, `url("${url}") format("woff2")`, { weight, display: "swap" })
  );

  let shards: FontFace[] = [];
  let done = false;
  /** 同一个任务里加入全部字体并切换：浏览器只在下一帧重排一次 */
  const enable = (): void => {
    if (done) return;
    done = true;
    for (const face of [...site, ...shards]) document.fonts.add(face);
    root.classList.remove("fonts-loading");
    try {
      sessionStorage.setItem("fonts", "1");
    } catch {
      // 隐私模式下不记录
    }
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const shardsRead = readShards().then((list) => {
    // 超时后才读到清单：单独补加（只在网络很慢时发生）
    if (done) for (const face of list) document.fonts.add(face);
    else shards = list;
  });
  const siteLoaded = waiting
    ? afterPageLoad().then(() => {
        timer = setTimeout(enable, LOAD_TIMEOUT_MS);
        return Promise.all(site.map((face) => face.load().catch(() => null)));
      })
    : Promise.resolve();

  void Promise.all([shardsRead, siteLoaded]).then(() => {
    clearTimeout(timer);
    enable();
  });
});
