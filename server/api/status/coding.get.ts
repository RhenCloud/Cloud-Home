import { defineEventHandler, getQuery } from "h3";
import { siteConfig } from "~/config";
import { proxyGetJson } from "~~/server/utils/proxy";
import { rememberLastGood } from "~~/server/utils/last-good";
import type { CodingLanguage, CodingStatus } from "~/types/api";

type HackatimeLanguage = { name: string; total_seconds: number; color?: string | null };

type HackatimePayload = {
  data?: {
    total_seconds?: number;
    daily_average?: number;
    languages?: HackatimeLanguage[];
  };
};

const TOP = 6;

/** 前 6 种语言按时长降序，其余与 Hackatime 自带的 Other 合并后排在最后。 */
function rank(list: HackatimeLanguage[]): CodingLanguage[] {
  const sum = list.reduce((n, l) => n + l.total_seconds, 0) || 1;
  const named = list
    .filter((l) => l.name !== "Other" && l.total_seconds > 0)
    .sort((a, b) => b.total_seconds - a.total_seconds);
  const otherSeconds =
    list.filter((l) => l.name === "Other").reduce((n, l) => n + l.total_seconds, 0) +
    named.slice(TOP).reduce((n, l) => n + l.total_seconds, 0);

  const out = named.slice(0, TOP).map((l) => ({
    name: l.name,
    seconds: l.total_seconds,
    percent: (l.total_seconds / sum) * 100,
    color: l.color && l.color !== "#888888" ? l.color : null,
  }));
  if (otherSeconds > 0) {
    out.push({
      name: "Other",
      seconds: otherSeconds,
      percent: (otherSeconds / sum) * 100,
      color: null,
    });
  }
  return out;
}

/** Hackatime 编码时长（公开接口）；?range=7d|all，默认近 7 天。 */
export default defineEventHandler(async (event): Promise<CodingStatus | null> => {
  const range: CodingStatus["range"] = getQuery(event).range === "all" ? "all" : "7d";
  const user = encodeURIComponent(siteConfig.status.hackatime.user);
  const params = new URLSearchParams({ features: "languages" });
  if (range === "7d") {
    const since = new Date(Date.now() - 6 * 86_400_000);
    params.set("start_date", since.toISOString().slice(0, 10));
  }

  const fresh = await proxyGetJson<HackatimePayload, CodingStatus | null>(event, {
    name: "Hackatime",
    url: `https://hackatime.hackclub.com/api/v1/users/${user}/stats?${params}`,
    allowedHosts: ["hackatime.hackclub.com"],
    cacheMaxAge: 600,
    fallback: null,
    transform: ({ data }) =>
      data
        ? {
            range,
            totalSeconds: data.total_seconds ?? 0,
            dailyAverage: data.daily_average ?? 0,
            languages: rank(data.languages ?? []),
          }
        : null,
  });
  return rememberLastGood(`coding:${range}`, fresh, 24 * 3_600_000);
});
