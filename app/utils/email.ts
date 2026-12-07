/**
 * 邮箱防采集：页面里不出现明文邮箱。
 *
 * - 链接：/api/b64email/<邮箱的 base64url>，点击后由服务端 302 到 mailto:（server/api/b64email/[code].get.ts）
 * - 显示：i [at] rhen.cloud 这种写法，按 @ 匹配的采集脚本抓不到
 *
 * 文章里的 mailto 链接与裸邮箱由 modules/content-email.ts 在构建时统一替换。
 */

/** 匹配一个邮箱地址（用于在文本里查找） */
export const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
/** 校验整串是否为邮箱 */
const EMAIL_EXACT = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export const isEmail = (s: string): boolean => EMAIL_EXACT.test(s);

/** UTF-8 → base64url（无填充） */
export function encodeEmail(email: string): string {
  const bytes = new TextEncoder().encode(email.trim());
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** base64url → 邮箱；解不出或不是邮箱时返回 null */
export function decodeEmail(code: string): string | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const email = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    return isEmail(email) ? email : null;
  } catch {
    return null;
  }
}

/** 站内跳转地址，替代 mailto: */
export const emailHref = (email: string): string => `/api/b64email/${encodeEmail(email)}`;

/** 页面上显示的邮箱：i [at] rhen.cloud */
export function emailDisplay(email: string): string {
  const at = email.lastIndexOf("@");
  return at > 0 ? `${email.slice(0, at)} [at] ${email.slice(at + 1)}` : email;
}

/** mailto: 里允许带过去的参数 */
export const MAILTO_PARAMS = ["subject", "body", "cc"] as const;

/** 配置 / 文章里的链接：mailto: 换成站内跳转（保留 subject / body / cc），其余原样返回 */
export function safeHref(url: string): string {
  if (!url.toLowerCase().startsWith("mailto:")) return url;
  const [addr = "", query = ""] = url.slice("mailto:".length).split("?", 2);
  let address: string;
  try {
    address = decodeURIComponent(addr);
  } catch {
    return url;
  }
  if (!isEmail(address)) return url;
  const params = new URLSearchParams(query);
  const kept = new URLSearchParams();
  for (const key of MAILTO_PARAMS) {
    const value = params.get(key);
    if (value) kept.set(key, value);
  }
  const qs = kept.toString();
  return qs ? `${emailHref(address)}?${qs}` : emailHref(address);
}
