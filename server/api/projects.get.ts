import { defineEventHandler, setResponseHeader } from "h3";
import { siteConfig } from "~/config";
import type { RepoStats } from "~/types/api";
import { rememberLastGood } from "~~/server/utils/last-good";
import { memo } from "~~/server/utils/memo";

const TIMEOUT_MS = 8000;
// GitHub 要求带 UA；匿名额度每小时 60 次，结果缓存 6 小时
const HEADERS = { Accept: "application/vnd.github+json", "User-Agent": "Cloud-Home" };

type Repo = { stargazers_count?: number; language?: string | null };

/** 只处理 github.com/<owner>/<repo> 形式的地址 */
function repoPath(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname !== "github.com") return null;
    const [owner, name] = u.pathname.split("/").filter(Boolean);
    return owner && name ? `${owner}/${name}` : null;
  } catch {
    return null;
  }
}

async function load(): Promise<RepoStats | null> {
  const targets = siteConfig.projects
    .map((p) => ({ url: p.url, path: repoPath(p.url) }))
    .filter((t): t is { url: string; path: string } => t.path !== null);

  const results = await Promise.all(
    targets.map(async ({ url, path }) => {
      try {
        const res = await fetch(`https://api.github.com/repos/${path}`, {
          headers: HEADERS,
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!res.ok) return null;
        const repo = (await res.json()) as Repo;
        return [
          url,
          { stars: repo.stargazers_count ?? 0, language: repo.language ?? null },
        ] as const;
      } catch {
        return null;
      }
    })
  );
  const ok = results.filter((r) => r !== null);
  // 一个都没拿到（多半是限流）视为失败，交给 rememberLastGood 兜底
  return ok.length ? Object.fromEntries(ok) : null;
}

/** 项目页的 GitHub ★ 与主语言。 */
export default defineEventHandler(async (event): Promise<RepoStats> => {
  const fresh = await memo("projects", 6 * 3_600_000, load);
  const result = rememberLastGood("projects", fresh, 7 * 86_400_000) ?? {};
  setResponseHeader(event, "Cache-Control", "public, max-age=3600");
  return result;
});
