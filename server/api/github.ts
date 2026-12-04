import { defineEventHandler } from "h3";
import { useRuntimeConfig } from "#imports";
import { siteConfig } from "~/config";
import { proxyGetJson } from "~~/server/utils/proxy";
import type { GithubLanguagesDTO } from "~/types/api";

const TOP_N = 5;

type GithubRepo = { language?: string | null };

/**
 * GitHub 仓库语言聚合代理：token 仅存在于服务端 runtimeConfig，
 * 客户端不再接触。上游失败时返回 null（200），保证 ISR/预渲染不被外部 API 拖垮。
 */
export default defineEventHandler(async (event): Promise<GithubLanguagesDTO | null> => {
  const config = useRuntimeConfig();

  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (config.githubToken) {
    headers.Authorization = `Bearer ${config.githubToken}`;
  }

  const username = siteConfig.github.username;

  return proxyGetJson<GithubRepo[], GithubLanguagesDTO | null>(event, {
    name: "GitHub",
    url: `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    allowedHosts: ["api.github.com"],
    headers,
    cacheMaxAge: 600,
    fallback: null,
    transform: (repos) => {
      if (!Array.isArray(repos)) return null;

      const counts = new Map<string, number>();
      for (const repo of repos) {
        if (!repo.language) continue;
        counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
      }
      const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
      if (total === 0) return { languages: [] };

      const languages = [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, TOP_N)
        .map(([name, count]) => ({ name, percent: Math.round((count / total) * 100) }));

      return { languages };
    },
  });
});
