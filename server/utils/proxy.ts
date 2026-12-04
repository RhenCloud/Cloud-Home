import { createError, setResponseHeader } from "h3";
import type { EventHandlerRequest, H3Event } from "h3";

const UPSTREAM_TIMEOUT_MS = 8000;

interface UpstreamProxyOptions<TUpstream, TResult> {
  /** 代理名，用于日志前缀 */
  name: string;
  /** 上游地址；null/空表示未配置，直接返回 fallback */
  url: string | null | undefined;
  /** 上游主机白名单：仅允许这些主机名（SSRF 防线，必填） */
  allowedHosts: readonly string[];
  /** 请求头（密钥在此组装，仅服务端可见） */
  headers?: Record<string, string>;
  /** 响应缓存秒数 */
  cacheMaxAge: number;
  /** 上游失败/未配置时的降级返回值 */
  fallback: TResult;
  /** 上游 JSON → 代理响应；返回 null 表示放弃，交由 fallback 处理 */
  transform: (data: TUpstream, response: Response) => TResult | null;
}

/**
 * 统一的第三方 GET 代理：GET-only 门禁、协议+主机白名单双重 SSRF 防线、
 * 超时、失败降级、缓存头、日志归一。
 * 上游任何失败都返回 fallback（200），保证 ISR/预渲染不被外部 API 拖垮。
 */
export async function proxyGetJson<TUpstream, TResult>(
  event: H3Event<EventHandlerRequest>,
  opts: UpstreamProxyOptions<TUpstream, TResult>
): Promise<TResult> {
  if (event.method !== "GET") {
    throw createError({ statusCode: 405, statusMessage: "Method Not Allowed" });
  }

  if (!opts.url) return opts.fallback;

  // SSRF 防线：仅允许 http(s)，且主机必须在白名单内。URL 仅来自服务端配置，不接受客户端输入。
  let parsed: URL;
  try {
    parsed = new URL(opts.url);
  } catch {
    console.warn(`${opts.name} upstream rejected: invalid URL`);
    return opts.fallback;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    console.warn(`${opts.name} upstream rejected: non-http(s) scheme`);
    return opts.fallback;
  }
  if (!opts.allowedHosts.includes(parsed.hostname)) {
    console.warn(`${opts.name} upstream rejected: host not in allowlist`);
    return opts.fallback;
  }

  try {
    const resp = await fetch(parsed, {
      headers: opts.headers,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!resp.ok) {
      console.warn(`${opts.name} upstream: ${resp.status}`);
      return opts.fallback;
    }

    const data = (await resp.json()) as TUpstream;
    const result = opts.transform(data, resp);
    if (result === null) return opts.fallback;

    setResponseHeader(event, "Cache-Control", `public, max-age=${opts.cacheMaxAge}`);
    return result;
  } catch (error) {
    console.warn(`${opts.name} proxy failed:`, error);
    return opts.fallback;
  }
}
