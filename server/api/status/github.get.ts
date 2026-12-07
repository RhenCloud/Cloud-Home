import { defineEventHandler, setResponseHeader } from "h3";
import { siteConfig } from "~/config";
import type { ContributionDay, GithubContributions } from "~/types/api";
import { rememberLastGood } from "~~/server/utils/last-good";
import { memo } from "~~/server/utils/memo";

const TIMEOUT_MS = 10_000;

/**
 * 解析 github.com/users/<name>/contributions（个人主页贡献图的片段，公开、无需 token）。
 * 每天是一个带 data-date / data-level 的 <td>，具体次数在 for=<td id> 的 <tool-tip> 里。
 * GitHub 改版导致解析不出数据时返回 null，前端显示失败态。
 */
function parse(html: string): { days: ContributionDay[]; total: number } | null {
  const tips = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
    const n = m[2]!.match(/^(\d[\d,]*) contribution/);
    tips.set(m[1]!, n ? Number(n[1]!.replace(/,/g, "")) : 0);
  }

  const days: ContributionDay[] = [];
  for (const m of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
    const tag = m[0];
    const id = tag.match(/\bid="([^"]+)"/)?.[1] ?? "";
    const level = Number(tag.match(/\bdata-level="(\d)"/)?.[1] ?? 0);
    days.push({
      date: m[1]!,
      count: tips.get(id) ?? 0,
      level: Math.min(4, Math.max(0, level)) as ContributionDay["level"],
    });
  }
  if (days.length < 300) return null;
  days.sort((a, b) => a.date.localeCompare(b.date));

  const headline = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
  const total = headline
    ? Number(headline[1]!.replace(/,/g, ""))
    : days.reduce((n, d) => n + d.count, 0);
  return { days, total };
}

async function load(username: string): Promise<GithubContributions | null> {
  try {
    const res = await fetch(
      `https://github.com/users/${encodeURIComponent(username)}/contributions`,
      { headers: { Accept: "text/html" }, signal: AbortSignal.timeout(TIMEOUT_MS) }
    );
    if (!res.ok) return null;
    const parsed = parse(await res.text());
    if (!parsed) {
      console.warn("GitHub contributions: page format changed, nothing parsed");
      return null;
    }
    return { username, ...parsed, profileUrl: `https://github.com/${username}` };
  } catch (error) {
    console.warn("GitHub contributions fetch failed:", error);
    return null;
  }
}

/** GitHub 贡献热力图（过去一年）。每小时最多抓一次。 */
export default defineEventHandler(async (event): Promise<GithubContributions | null> => {
  const username = siteConfig.github.username;
  const fresh = await memo(`github:${username}`, 3_600_000, () => load(username));
  if (fresh) setResponseHeader(event, "Cache-Control", "public, max-age=1800");
  return rememberLastGood(`github:${username}`, fresh, 24 * 3_600_000);
});
