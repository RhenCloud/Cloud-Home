import { createError, defineEventHandler, setResponseHeader } from "h3";
import { siteConfig } from "~/config";
import type { MinecraftSkin } from "~/types/api";
import { rememberLastGood } from "~~/server/utils/last-good";
import { memo } from "~~/server/utils/memo";

const TIMEOUT_MS = 8000;

type Profile = { id: string; name: string };
type SessionProfile = { id: string; name: string; properties?: { name: string; value: string }[] };
type PlayerDb = {
  data?: {
    player?: { raw_id?: string; username?: string; properties?: SessionProfile["properties"] };
  };
};
type McProxy<T> = { ok?: boolean; data?: T };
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

/** 官方接口：用户名 → UUID → session profile。Mojang 对 Cloudflare Workers 出口一律 403，只在本地 / Node 部署可用 */
async function fromMojang(name: string): Promise<SessionProfile | null> {
  const profile = await getJson<Profile>(`https://api.mojang.com/users/profiles/minecraft/${name}`);
  if (!profile?.id) return null;
  return getJson<SessionProfile>(
    `https://sessionserver.mojang.com/session/minecraft/profile/${profile.id}`
  );
}

/** playerdb.co：一次请求返回 UUID 与 textures 属性 */
async function fromPlayerDb(name: string): Promise<SessionProfile | null> {
  const res = await getJson<PlayerDb>(`https://playerdb.co/api/player/minecraft/${name}`);
  const p = res?.data?.player;
  return p?.raw_id && p.username
    ? { id: p.raw_id, name: p.username, properties: p.properties }
    : null;
}

/** mcproxy.dev：Mojang 接口的缓存代理，profile 只接受 UUID，所以分两步 */
async function fromMcProxy(name: string): Promise<SessionProfile | null> {
  const uuid = (await getJson<McProxy<Profile>>(`https://mcproxy.dev/uuid/${name}`))?.data?.id;
  if (!uuid) return null;
  const res = await getJson<McProxy<SessionProfile>>(`https://mcproxy.dev/profile/${uuid}`);
  return res?.data ?? null;
}

/** 按顺序尝试，取第一个带 textures 的结果 */
async function sessionProfile(username: string): Promise<SessionProfile | null> {
  const name = encodeURIComponent(username);
  for (const source of [fromMojang, fromPlayerDb, fromMcProxy]) {
    const profile = await source(name);
    if (profile?.properties?.some((p) => p.name === "textures")) return profile;
  }
  return null;
}

/** session profile 里 base64 的 textures → 皮肤、模型与官方披风 */
async function load(username: string): Promise<MinecraftSkin | null> {
  const session = await sessionProfile(username);
  const raw = session?.properties?.find((p) => p.name === "textures")?.value;
  if (!session || !raw) return null;

  let textures: Textures;
  try {
    textures = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as Textures;
  } catch {
    return null;
  }
  const skin = textures.textures?.SKIN;
  if (!skin?.url) return null;

  return {
    name: session.name,
    uuid: session.id,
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
