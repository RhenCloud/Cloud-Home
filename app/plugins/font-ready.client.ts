import { defineNuxtPlugin } from "#app";

/**
 * Maple Mono CN 字体的异步启用与分片批量切换。
 *
 * 1. 不阻塞首屏：nuxt.config 里的 result.css 以 media=print 下载（不参与渲染）。这里另建
 *    media=all 的 <link>（命中缓存）真正启用 @font-face。不直接改原 link 的 media：
 *    它归 unhead 管，hydration 时会被写回 print。
 * 2. 避免逐片重排：Maple 按 unicode-range 切成两百多个分片，首页用到几十个，font-display: swap
 *    下每片到达都会整页重排一次（实测单次可达 500ms）。会话内首次访问时，head 内联脚本在首帧前给
 *    html 加 .fonts-loading（base.css 里此时用系统等宽字体）；这里用 document.fonts.load
 *    把本页用到的分片一起下完，再移除 .fonts-loading，只重排一次。最多等 2.5s。
 *    同一会话后续访问分片已在缓存里，不再走这个流程。
 */
const FAMILY = '"Maple Mono CN"';
const TIMEOUT_MS = 2500;

/** 为每个 print 预载的 result.css 建一个生效的副本，全部 load 后 resolve */
function enableSheets(): Promise<unknown> {
  const sources = document.querySelectorAll<HTMLLinkElement>("link[data-maple]");
  return Promise.all(
    [...sources].map(
      (src) =>
        new Promise((resolve) => {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = src.href;
          link.addEventListener("load", resolve, { once: true });
          link.addEventListener("error", resolve, { once: true });
          src.after(link);
        })
    )
  );
}

/** 本页实际用到的文字；粗体单独收集，只为这些字载 700 分片（否则会为整页每个字多下一遍） */
function collectText(): { regular: string; bold: string } {
  const regular = document.body.innerText || "";
  let bold = "";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (el && Number(getComputedStyle(el).fontWeight) >= 600) bold += n.textContent ?? "";
  }
  return { regular, bold };
}

export default defineNuxtPlugin(() => {
  const root = document.documentElement;
  const sheets = enableSheets();
  if (!root.classList.contains("fonts-loading")) return;

  let done = false;
  const reveal = (): void => {
    if (done) return;
    done = true;
    root.classList.remove("fonts-loading");
    try {
      sessionStorage.setItem("fonts", "1");
    } catch {
      // 隐私模式下不记录
    }
  };

  void sheets.then(() => {
    const { regular, bold } = collectText();
    const loads = [document.fonts.load(`400 16px ${FAMILY}`, regular).catch(() => [])];
    if (bold.trim()) loads.push(document.fonts.load(`700 16px ${FAMILY}`, bold).catch(() => []));
    void Promise.all(loads).then(() => requestAnimationFrame(reveal));
  });
  setTimeout(reveal, TIMEOUT_MS);
});
