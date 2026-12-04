import { defineEventHandler } from "h3";
import { useRuntimeConfig } from "#imports";
import { siteConfig } from "~/config";
import { proxyGetJson } from "~~/server/utils/proxy";
import type { UmamiStatsDTO } from "~/types/api";

/**
 * Umami 统计代理：Bearer key 仅留在服务端（密钥不下发客户端）。
 * 上游失败或未配置时返回 null，前端据此隐藏统计行。
 */
export default defineEventHandler(async (event): Promise<UmamiStatsDTO | null> => {
  const config = useRuntimeConfig();
  const { apiBase, websiteId } = siteConfig.umami;
  if (!config.umamiApiKey || !apiBase || !websiteId) {
    return null;
  }

  const endAt = Date.now();
  const startAt = new Date(siteConfig.siteMeta.startDate).getTime();

  return proxyGetJson<{ pageviews?: number; visitors?: number }, UmamiStatsDTO | null>(event, {
    name: "Umami",
    url: `${apiBase}/v1/websites/${encodeURIComponent(websiteId)}/stats?startAt=${startAt}&endAt=${endAt}`,
    allowedHosts: ["api.umami.is"],
    headers: { Authorization: `Bearer ${config.umamiApiKey}` },
    cacheMaxAge: 60,
    fallback: null,
    transform: (data) => ({
      pageviews: data.pageviews ?? 0,
      visitors: data.visitors ?? 0,
    }),
  });
});
