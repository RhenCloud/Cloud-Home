import { createError, defineEventHandler } from "h3";
import { siteConfig } from "~/config";
import type { MusicTrack } from "~/types/api";
import { rememberLastGood } from "~~/server/utils/last-good";
import { metingBases } from "~~/server/utils/meting";
import { proxyGetJson } from "~~/server/utils/proxy";

type MetingSong = {
  title?: string;
  name?: string;
  author?: string;
  artist?: string;
  pic?: string;
  url?: string;
  lrc?: string;
};

function normalize(song: MetingSong): MusicTrack | null {
  const id = (song.url ?? song.lrc ?? "").match(/[?&]id=(\d+)/)?.[1];
  if (!id || !song.url) return null;
  return {
    id,
    title: song.title || song.name || "未知歌曲",
    artist: song.author || song.artist || "未知歌手",
    // 网易云封面默认是原图，加参数取 160px 缩略图
    cover: song.pic ? `${song.pic.replace(/^http:/, "https:")}?param=160y160` : null,
    url: song.url,
  };
}

/** RailPlayer 歌单：服务端依次尝试各 Meting API，成功结果缓存 1 小时，上游全挂时沿用旧结果。 */
export default defineEventHandler(async (event): Promise<MusicTrack[]> => {
  const { playlistId, enable } = siteConfig.music;
  if (!enable) throw createError({ statusCode: 404, statusMessage: "Music disabled" });

  const { bases, hosts } = metingBases();
  for (const base of bases) {
    const tracks = await proxyGetJson<MetingSong[], MusicTrack[] | null>(event, {
      name: "Meting",
      url: `${base}?server=netease&type=playlist&id=${encodeURIComponent(playlistId)}`,
      allowedHosts: hosts,
      cacheMaxAge: 3600,
      fallback: null,
      transform: (data) => {
        const list = Array.isArray(data)
          ? data.map(normalize).filter((t): t is MusicTrack => t !== null)
          : [];
        return list.length ? list : null;
      },
    });
    if (tracks) return rememberLastGood("music:playlist", tracks, 0) ?? tracks;
  }

  const stale = rememberLastGood<MusicTrack[]>("music:playlist", null, 24 * 3_600_000);
  if (stale) return stale;
  throw createError({ statusCode: 502, statusMessage: "Playlist unavailable" });
});
