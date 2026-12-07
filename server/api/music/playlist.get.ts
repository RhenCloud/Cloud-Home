import { createError, defineEventHandler, setResponseHeader } from "h3";
import { siteConfig } from "~/config";
import type { MusicTrack } from "~/types/api";
import { rememberLastGood } from "~~/server/utils/last-good";
import { metingFetch, normalizeSong, type MetingSong } from "~~/server/utils/meting";

function toTrack(s: MetingSong): MusicTrack | null {
  const song = normalizeSong(s);
  if (!song || !s.url) return null;
  return {
    id: song.id,
    title: song.title || "未知歌曲",
    artist: song.artist || "未知歌手",
    cover: song.cover,
    url: s.url,
  };
}

/** RailPlayer 歌单：依次尝试各 Meting API（多实例降级），上游全挂时沿用 24 小时内的旧结果。 */
export default defineEventHandler(async (event): Promise<MusicTrack[]> => {
  const { playlistId, enable } = siteConfig.music;
  if (!enable) throw createError({ statusCode: 404, statusMessage: "Music disabled" });

  const raw = await metingFetch({ server: "netease", type: "playlist", id: playlistId });
  const tracks = raw?.map(toTrack).filter((t): t is MusicTrack => t !== null) ?? [];
  const result = rememberLastGood("music:playlist", tracks.length ? tracks : null, 24 * 3_600_000);
  if (!result) throw createError({ statusCode: 502, statusMessage: "Playlist unavailable" });
  setResponseHeader(event, "Cache-Control", "public, max-age=3600");
  return result;
});
