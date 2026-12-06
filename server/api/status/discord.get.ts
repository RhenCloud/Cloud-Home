import { defineEventHandler } from "h3";
import { siteConfig } from "~/config";
import { proxyGetJson } from "~~/server/utils/proxy";
import { rememberLastGood } from "~~/server/utils/last-good";
import type { DiscordActivity, DiscordStatus } from "~/types/api";

type LanyardActivity = {
  type: number;
  name: string;
  details?: string | null;
  state?: string | null;
  application_id?: string;
  timestamps?: { start?: number; end?: number };
  assets?: { large_image?: string };
  emoji?: { name?: string };
};

type LanyardPayload = {
  success: boolean;
  data?: {
    discord_user: {
      id: string;
      username: string;
      global_name?: string | null;
      avatar?: string | null;
    };
    discord_status: DiscordStatus["presence"];
    activities?: LanyardActivity[];
  };
};

/** Discord 资源地址：外链图走 media 代理，Spotify 走 scdn，其余是应用资源。 */
function assetUrl(a: LanyardActivity): string | null {
  const img = a.assets?.large_image;
  if (!img) return null;
  if (img.startsWith("mp:external/")) return `https://media.discordapp.net/${img.slice(3)}`;
  if (img.startsWith("spotify:")) return `https://i.scdn.co/image/${img.slice(8)}`;
  if (a.application_id)
    return `https://cdn.discordapp.com/app-assets/${a.application_id}/${img}.png`;
  return null;
}

const KINDS: Record<number, DiscordActivity["kind"]> = { 0: "game", 2: "listening", 3: "watching" };

/** Discord 在线状态（Lanyard，公开接口）；未配置用户 ID 时返回 null。 */
export default defineEventHandler(async (event): Promise<DiscordStatus | null> => {
  const id = siteConfig.status.discord.userId;
  const fresh = await proxyGetJson<LanyardPayload, DiscordStatus | null>(event, {
    name: "Lanyard",
    url: id ? `https://api.lanyard.rest/v1/users/${encodeURIComponent(id)}` : null,
    allowedHosts: ["api.lanyard.rest"],
    cacheMaxAge: 15,
    fallback: null,
    transform: ({ success, data }) => {
      if (!success || !data) return null;
      const user = data.discord_user;
      const list = data.activities ?? [];
      // type 4 是自定义状态，单独显示在用户名下面
      const custom = list.find((a) => a.type === 4);
      return {
        name: user.global_name || user.username,
        username: user.username,
        avatar: user.avatar
          ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
          : null,
        presence: data.discord_status,
        custom: custom
          ? [custom.emoji?.name, custom.state].filter(Boolean).join(" ") || null
          : null,
        activities: list
          .filter((a) => a.type !== 4)
          .map((a) => ({
            name: a.name,
            details: a.details ?? null,
            state: a.state ?? null,
            start: a.timestamps?.start ?? null,
            image: assetUrl(a),
            kind: KINDS[a.type] ?? "other",
          })),
      };
    },
  });
  return rememberLastGood("discord", fresh, 10 * 60_000);
});
