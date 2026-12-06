import { defineEventHandler } from "h3";
import { siteConfig } from "~/config";
import { proxyGetJson } from "~~/server/utils/proxy";
import { rememberLastGood } from "~~/server/utils/last-good";
import type { SleepyStatus, StatusTone } from "~/types/api";

type SleepyDevicePayload = {
  show_name?: string;
  using?: boolean;
  app_name?: string;
  status?: string;
};

type SleepyPayload = {
  success?: boolean;
  device?: Record<string, SleepyDevicePayload>;
  last_updated?: number;
  status?: { color?: string; name?: string; desc?: string };
};

/** awake → 在线；sleeping → 灰；其余（忙、离开等）→ 警示色。 */
const toneOf = (color: string | undefined): StatusTone =>
  color === "awake" ? "ok" : color === "sleeping" ? "muted" : "warn";

/** sleepy 在线状态（DESIGN §8.10）：公开接口，无需密钥。 */
export default defineEventHandler(async (event): Promise<SleepyStatus | null> => {
  const base = siteConfig.status.sleepy.url.replace(/\/$/, "");
  // 白名单取自配置本身；配置地址非法时直接按失败处理
  let host: string;
  try {
    host = new URL(base).hostname;
  } catch {
    return null;
  }
  const fresh = await proxyGetJson<SleepyPayload, SleepyStatus | null>(event, {
    name: "Sleepy",
    url: `${base}/api/status/query`,
    allowedHosts: [host],
    cacheMaxAge: 15,
    fallback: null,
    transform: (data) => {
      if (!data.status) return null;
      const devices = Object.entries(data.device ?? {}).map(([id, d]) => ({
        id,
        name: d.show_name || id,
        app: d.app_name || d.status || null,
        using: Boolean(d.using),
      }));
      return {
        name: data.status.name ?? "未知",
        desc: data.status.desc ?? "",
        tone: toneOf(data.status.color),
        devices,
        updatedAt: data.last_updated ? Math.round(data.last_updated * 1000) : null,
      };
    },
  });
  return rememberLastGood("sleepy", fresh, 10 * 60_000);
});
