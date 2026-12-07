import {
  createError,
  defineEventHandler,
  getQuery,
  getRouterParam,
  setResponseHeaders,
  setResponseStatus,
} from "h3";
import { decodeEmail, isEmail, MAILTO_PARAMS } from "~/utils/email";

/**
 * 邮箱跳转：/api/b64email/<base64url> → 302 mailto:。
 * 页面里只有这个地址，不出现明文邮箱，减少被采集后收到垃圾邮件。
 * 只接受解码后是合法邮箱的请求，其余一律 404；不缓存、不收录。
 * 查询参数里的 subject / body / cc 原样带给 mailto:（cc 也须是合法邮箱）。
 */
export default defineEventHandler((event): string => {
  const email = decodeEmail(getRouterParam(event, "code") ?? "");
  if (!email) throw createError({ statusCode: 404, statusMessage: "Not Found" });

  const query = getQuery(event);
  const params: string[] = [];
  for (const key of MAILTO_PARAMS) {
    const value = query[key];
    if (typeof value !== "string" || !value) continue;
    if (key === "cc" && !isEmail(value)) continue;
    params.push(`${key}=${encodeURIComponent(value)}`);
  }

  setResponseStatus(event, 302);
  setResponseHeaders(event, {
    location: `mailto:${email}${params.length ? `?${params.join("&")}` : ""}`,
    "cache-control": "no-store",
    "x-robots-tag": "noindex, nofollow",
  });
  // 不用 h3 的 sendRedirect：它会在响应正文里再写一遍目标地址
  return "";
});
