import { defineEventHandler, setResponseHeader } from "h3";
import { useRuntimeConfig } from "#imports";
import { proxyGetJson } from "~~/server/utils/proxy";
import type { WakatimeResponse, WakaStatsDTO } from "~/types/api";

/** 允许的上游主机白名单；地址只能来自服务端 runtimeConfig，query 参数一律忽略。 */
const ALLOWED_HOSTS = ["wakatime.com", "api.wakatime.com", "wakapi.rhen.cloud"] as const;

const UPSTREAM_TIMEOUT_MS = 8000;

const EMPTY: WakatimeResponse = { weekly: null, allTime: null };

type WakaStatsPayload = { data?: WakaStatsDTO };

export default defineEventHandler(async (event): Promise<WakatimeResponse> => {
  const config = useRuntimeConfig();
  const apiKey = config.wakapiApiKey;
  const apiUrl = config.wakapiApiUrl;

  if (!apiKey || !apiUrl) return EMPTY;

  // WakaTime v1 规范：Basic base64("<api_key>:")，冒号不可省
  const headers = { Authorization: "Basic " + Buffer.from(`${apiKey}:`).toString("base64") };
  const base = apiUrl.replace(/\/$/, "");

  const weekly = await proxyGetJson<WakaStatsPayload, WakatimeResponse>(event, {
    name: "Wakapi",
    url: `${base}/users/current/stats/last_7_days`,
    allowedHosts: ALLOWED_HOSTS,
    headers,
    cacheMaxAge: 60,
    fallback: EMPTY,
    transform: (data) => ({ weekly: data.data ?? null, allTime: null }),
  });

  // weekly 失败（降级为全空）时不再请求 allTime，避免对故障上游二次加压
  if (!weekly.weekly) return weekly;

  // allTime 为可选补充：失败不影响 weekly 结果
  try {
    const allTimeRes = await fetch(`${base}/users/current/stats/all_time`, {
      headers,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (allTimeRes.ok) {
      const allTimeData = (await allTimeRes.json()) as WakaStatsPayload;
      weekly.allTime = allTimeData.data ?? null;
    }
  } catch {
    console.warn("Wakapi allTime fetch failed, weekly data still returned");
  }

  // proxyGetJson 已为 weekly 响应设置缓存头；二次写覆盖，保持语义明确
  setResponseHeader(event, "Cache-Control", "public, max-age=60");
  return weekly;
});
