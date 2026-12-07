import { defineEventHandler } from "h3";
import { siteConfig } from "~/config";
import { proxyGetJson } from "~~/server/utils/proxy";
import { memo } from "~~/server/utils/memo";
import type { UmamiStatsDTO } from "~/types/api";

/**
 * 页脚访问统计：读自建 Umami 的公开分享链接。
 *
 * 流程与 Umami 分享页本身一致：
 * 1. GET {apiBase}/api/share/{shareId} 换一个只读 token（不需要账号或 API Key）
 * 2. 带上 x-umami-share-token 与 x-umami-share-context: 1 请求 /api/websites/{id}/stats
 *    （少了 share-context 头会 401）
 * token 不常变，进程内缓存 1 小时；上游失败或未配置时返回 null，前端据此隐藏统计行。
 */
type ShareInfo = { token?: string; websiteId?: string };

const TOKEN_TTL_MS = 60 * 60 * 1000;

async function shareToken(apiBase: string, shareId: string): Promise<string | null> {
  return memo(`umami-share:${shareId}`, TOKEN_TTL_MS, async () => {
    try {
      const resp = await fetch(`${apiBase}/api/share/${encodeURIComponent(shareId)}`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!resp.ok) {
        console.warn(`Umami share upstream: ${resp.status}`);
        return null;
      }
      const data = (await resp.json()) as ShareInfo;
      return data.token ?? null;
    } catch (error) {
      console.warn("Umami share failed:", error);
      return null;
    }
  });
}

export default defineEventHandler(async (event): Promise<UmamiStatsDTO | null> => {
  const { enable, apiBase, websiteId, shareId } = siteConfig.umami;
  if (!enable || !apiBase || !websiteId || !shareId) return null;
  // 白名单只放配置里这一个主机；apiBase 写错时直接不显示统计
  let host: string;
  try {
    host = new URL(apiBase).hostname;
  } catch {
    return null;
  }

  const token = await shareToken(apiBase, shareId);
  if (!token) return null;

  const startAt = new Date(siteConfig.siteMeta.startDate).getTime();
  const endAt = Date.now();

  return proxyGetJson<{ pageviews?: number; visitors?: number }, UmamiStatsDTO | null>(event, {
    name: "Umami",
    url: `${apiBase}/api/websites/${encodeURIComponent(websiteId)}/stats?startAt=${startAt}&endAt=${endAt}`,
    allowedHosts: [host],
    headers: { "x-umami-share-token": token, "x-umami-share-context": "1" },
    cacheMaxAge: 60,
    fallback: null,
    transform: (data) => ({
      pageviews: data.pageviews ?? 0,
      visitors: data.visitors ?? 0,
    }),
  });
});
