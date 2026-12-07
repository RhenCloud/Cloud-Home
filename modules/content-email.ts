/**
 * 构建时把文章里的邮箱换成防采集写法（与 app/utils/email.ts 一致）：
 *
 * - mailto: 链接 → /api/b64email/<base64url>（服务端 302 到 mailto:），并加 rel="nofollow"
 * - 正文里的邮箱文字（含 GFM 自动链接出来的）→ i [at] rhen.cloud
 *
 * 在 content:file:afterParse 里改写，页面、RSS（content:encoded）、搜索索引都只拿到改写后的内容。
 */
import { defineNuxtModule } from "nuxt/kit";
import { EMAIL_PATTERN, emailDisplay, safeHref } from "../app/utils/email";

type MinimarkNode = string | [string, Record<string, unknown>, ...MinimarkNode[]];

const maskText = (text: string): string =>
  text.replace(EMAIL_PATTERN, (address) => emailDisplay(address));

function rewrite(node: MinimarkNode): MinimarkNode {
  if (typeof node === "string") return maskText(node);
  const [tag, props, ...children] = node;
  if (tag === "code" || tag === "pre") return node; // 代码块原样保留
  if (tag === "a" && typeof props.href === "string" && /^mailto:/i.test(props.href)) {
    props.href = safeHref(props.href);
    props.rel = "nofollow";
  }
  return [tag, props, ...children.map(rewrite)];
}

export default defineNuxtModule({
  meta: { name: "content-email" },
  setup(_options, nuxt) {
    nuxt.hook("content:file:afterParse", ({ content }) => {
      const body = (content as { body?: { type?: string; value?: MinimarkNode[] } }).body;
      if (body?.type === "minimark" && Array.isArray(body.value)) {
        body.value = body.value.map(rewrite);
      }
      const record = content as Record<string, unknown>;
      for (const key of ["title", "description"]) {
        if (typeof record[key] === "string") record[key] = maskText(record[key] as string);
      }
    });
  },
});
