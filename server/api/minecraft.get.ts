import { createError, defineEventHandler, setResponseHeader } from "h3";
import { siteConfig } from "~/config";
import type { MinecraftSkin } from "~/types/api";
import { rememberLastGood } from "~~/server/utils/last-good";
import { memo } from "~~/server/utils/memo";

const TIMEOUT_MS = 8000;

type Profile = { id: string; name: string };
type SessionProfile = { id: string; name: string; properties?: { name: string; value: string }[] };
type Textures = {
  textures?: {
    SKIN?: { url: string; metadata?: { model?: string } };
    CAPE?: { url: string };
  };
};

/** Mojang 返回 http 地址；textures.minecraft.net 支持 https 且带 CORS 头，前端可直接加载。 */
const https = (url: string): string => url.replace(/^http:/, "https:");

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** 用户名 → UUID → session profile（含 base64 的 textures），取皮肤、模型与官方披风。 */
async function load(username: string): Promise<MinecraftSkin | null> {
  const profile = await getJson<Profile>(
    `https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(username)}`
  );
  if (!profile?.id) return null;

  const session = await getJson<SessionProfile>(
    `https://sessionserver.mojang.com/session/minecraft/profile/${profile.id}`
  );
  const raw = session?.properties?.find((p) => p.name === "textures")?.value;
  if (!raw) return null;

  let textures: Textures;
  try {
    textures = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as Textures;
  } catch {
    return null;
  }
  const skin = textures.textures?.SKIN;
  if (!skin?.url) return null;

  return {
    name: profile.name,
    uuid: profile.id,
    skin: https(skin.url),
    model: skin.metadata?.model === "slim" ? "slim" : "default",
    cape: textures.textures?.CAPE?.url ? https(textures.textures.CAPE.url) : null,
  };
}

/** 关于页 Minecraft 皮肤卡。Mojang 接口限流较严，结果缓存 1 小时，失败时沿用旧结果。 */
export default defineEventHandler(async (event): Promise<MinecraftSkin> => {
  const username = siteConfig.minecraft.username;
  const fresh = await memo(`minecraft:${username}`, 3_600_000, () => load(username));
  const result = rememberLastGood(`minecraft:${username}`, fresh, 7 * 86_400_000);
  if (!result) throw createError({ statusCode: 502, statusMessage: "Mojang unavailable" });
  setResponseHeader(event, "Cache-Control", "public, max-age=3600");
  return result;
});
