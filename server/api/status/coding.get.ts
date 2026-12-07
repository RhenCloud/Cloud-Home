import { defineEventHandler, getQuery, setResponseHeader } from "h3";
import { siteConfig } from "~/config";
import type { CodingBar, CodingLanguage, CodingStatus } from "~/types/api";
import { rememberLastGood } from "~~/server/utils/last-good";
import { memo } from "~~/server/utils/memo";

type HackatimeLanguage = { name: string; total_seconds: number; color?: string | null };
type HackatimeStats = {
  total_seconds?: number;
  daily_average?: number;
  languages?: HackatimeLanguage[];
};

const TIMEOUT_MS = 8000;
const TOP = 5;
const WEEKDAY = ["日", "一", "二", "三", "四", "五", "六"];

/**
 * Hackatime 公开统计。区间是 [start_date, end_date)：单日要传「当天 → 次日」。
 * 日期按 UTC 计算，与 Hackatime 返回的区间一致。
 */
async function stats(params: Record<string, string>): Promise<HackatimeStats | null> {
  const user = encodeURIComponent(siteConfig.status.hackatime.user);
  const qs = new URLSearchParams(params);
  try {
    const res = await fetch(`https://hackatime.hackclub.com/api/v1/users/${user}/stats?${qs}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return ((await res.json()) as { data?: HackatimeStats }).data ?? null;
  } catch {
    return null;
  }
}

const ymd = (d: Date): string => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number): Date => new Date(d.getTime() + n * 86_400_000);

/** 前 5 种语言按时长降序，其余与 Hackatime 自带的 Other 合并后排在最后。 */
function rank(list: HackatimeLanguage[]): CodingLanguage[] {
  const sum = list.reduce((n, l) => n + l.total_seconds, 0) || 1;
  const named = list
    .filter((l) => l.name !== "Other" && l.total_seconds > 0)
    .sort((a, b) => b.total_seconds - a.total_seconds);
  const rest =
    list.filter((l) => l.name === "Other").reduce((n, l) => n + l.total_seconds, 0) +
    named.slice(TOP).reduce((n, l) => n + l.total_seconds, 0);
  const out: CodingLanguage[] = named.slice(0, TOP).map((l) => ({
    name: l.name,
    seconds: l.total_seconds,
    percent: (l.total_seconds / sum) * 100,
    color: l.color && l.color !== "#888888" ? l.color : null,
  }));
  if (rest > 0)
    out.push({ name: "Other", seconds: rest, percent: (rest / sum) * 100, color: null });
  return out;
}

/** 近 7 天：每天一次请求拿当日时长，再取整段的语言分布。 */
async function lastWeek(): Promise<CodingStatus | null> {
  const today = new Date(`${ymd(new Date())}T00:00:00Z`);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const [perDay, range] = await Promise.all([
    Promise.all(days.map((d) => stats({ start_date: ymd(d), end_date: ymd(addDays(d, 1)) }))),
    stats({ features: "languages", start_date: ymd(days[0]!), end_date: ymd(addDays(today, 1)) }),
  ]);
  if (!range || perDay.some((d) => d === null)) return null;

  const bars: CodingBar[] = days.map((d, i) => ({
    key: ymd(d),
    label: WEEKDAY[d.getUTCDay()]!,
    seconds: perDay[i]?.total_seconds ?? 0,
    current: i === 6,
  }));
  const total = bars.reduce((n, b) => n + b.seconds, 0);
  return {
    range: "7d",
    totalSeconds: total,
    dailyAverage: total / 7,
    bars,
    languages: rank(range.languages ?? []),
  };
}

/** 全部：累计与语言来自全量统计；柱状图是近 12 个月按月合计。 */
async function allTime(): Promise<CodingStatus | null> {
  const now = new Date();
  const months = Array.from(
    { length: 12 },
    (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1))
  );
  const [perMonth, all] = await Promise.all([
    Promise.all(
      months.map((m) =>
        stats({
          start_date: ymd(m),
          end_date: ymd(new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1))),
        })
      )
    ),
    stats({ features: "languages" }),
  ]);
  if (!all || perMonth.some((m) => m === null)) return null;

  return {
    range: "all",
    totalSeconds: all.total_seconds ?? 0,
    dailyAverage: all.daily_average ?? 0,
    bars: months.map((m, i) => ({
      key: ymd(m).slice(0, 7),
      label: `${m.getUTCMonth() + 1}月`,
      seconds: perMonth[i]?.total_seconds ?? 0,
      current: i === 11,
    })),
    languages: rank(all.languages ?? []),
  };
}

/** 写代码模块（DESIGN §8.10）：?range=7d|all。上游一次要发多次请求，结果在进程内缓存 10 分钟。 */
export default defineEventHandler(async (event): Promise<CodingStatus | null> => {
  const range: CodingStatus["range"] = getQuery(event).range === "all" ? "all" : "7d";
  const fresh = await memo(`coding:${range}`, 600_000, range === "all" ? allTime : lastWeek);
  if (fresh) setResponseHeader(event, "Cache-Control", "public, max-age=600");
  return rememberLastGood(`coding:${range}`, fresh, 24 * 3_600_000);
});
