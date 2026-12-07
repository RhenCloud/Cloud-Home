import { defineEventHandler } from "h3";
import { siteConfig } from "~/config";
import { proxyGetJson } from "~~/server/utils/proxy";
import { rememberLastGood } from "~~/server/utils/last-good";
import { findNeteaseSong } from "~~/server/utils/meting";
import type { ListeningStatus, ListenTrack } from "~/types/api";

type LBListen = {
  listened_at?: number;
  track_metadata: {
    track_name: string;
    artist_name: string;
    release_name?: string;
    mbid_mapping?: { caa_release_mbid?: string; caa_id?: number };
  };
};

type LBPayload = { payload?: { listens?: LBListen[] } };

// MetaBrainz 会对不合规 UA 弹浏览器验证页，必须按 "App/版本 ( 联系方式 )" 填写
const HEADERS = { "User-Agent": "Cloud-Home/2.0 ( https://rhen.cloud )" };

/**
 * 网易云搜索最多等这么久：没搜完的不阻塞本次响应（先给搜索页链接、无封面），
 * 搜索在后台继续，结果进 24 小时缓存，下一次轮询就能用上。
 */
const SEARCH_BUDGET_MS = 2500;

function withBudget<T>(p: Promise<T | null>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]).catch(
    () => null
  );
}

const neteaseSearchUrl = (title: string, artist: string): string =>
  `https://music.163.com/#/search/m/?s=${encodeURIComponent(`${title} ${artist}`.trim())}&type=1`;

/**
 * LB 条目 → 展示用曲目。封面优先 Cover Art Archive；
 * 没有 MBID 匹配（SPlayer 新提交常见）时用 Meting 在网易云按「歌名 + 歌手」搜同一首歌取封面。
 * 每首都给网易云链接：匹配上是歌曲页，匹配不上退回搜索页。
 */
async function toTrack(l: LBListen): Promise<ListenTrack> {
  const m = l.track_metadata;
  const caa = m.mbid_mapping;
  const caaCover =
    caa?.caa_release_mbid && caa.caa_id
      ? `https://coverartarchive.org/release/${caa.caa_release_mbid}/${caa.caa_id}-250.jpg`
      : null;
  const netease = await withBudget(findNeteaseSong(m.track_name, m.artist_name), SEARCH_BUDGET_MS);
  return {
    title: m.track_name,
    artist: m.artist_name,
    album: m.release_name || null,
    cover: caaCover ?? netease?.cover ?? null,
    neteaseUrl: netease
      ? `https://music.163.com/#/song?id=${netease.id}`
      : neteaseSearchUrl(m.track_name, m.artist_name),
    neteaseMatched: Boolean(netease),
    at: l.listened_at ? l.listened_at * 1000 : null,
  };
}

/** ListenBrainz 正在听 + 最近播放（DESIGN §8.10 数据规则）。 */
export default defineEventHandler(async (event): Promise<ListeningStatus | null> => {
  const user = encodeURIComponent(siteConfig.status.listenbrainz.user);
  const base = `https://api.listenbrainz.org/1/user/${user}`;
  const common = {
    allowedHosts: ["api.listenbrainz.org"],
    headers: HEADERS,
    cacheMaxAge: 30,
    fallback: null,
    transform: (data: LBPayload) => data.payload?.listens ?? null,
  };

  const [playing, listens] = await Promise.all([
    proxyGetJson<LBPayload, LBListen[] | null>(event, {
      ...common,
      name: "ListenBrainz",
      url: `${base}/playing-now`,
    }),
    proxyGetJson<LBPayload, LBListen[] | null>(event, {
      ...common,
      name: "ListenBrainz",
      url: `${base}/listens?count=6`,
    }),
  ]);
  // 验证页 / 限流时沿用最近一次成功结果，最长 6 小时
  if (!listens) return rememberLastGood<ListeningStatus>("listening", null, 6 * 3_600_000);

  const current = playing?.[0];
  // 正在播放的歌如果已经被 scrobble 过，会同时出现在 listens 第一条：去掉，避免列表里连着两条一样的
  const sameSong = (a: LBListen, b: LBListen): boolean =>
    a.track_metadata.track_name === b.track_metadata.track_name &&
    a.track_metadata.artist_name === b.track_metadata.artist_name;
  const history =
    current && listens[0] && sameSong(current, listens[0]) ? listens.slice(1) : listens;
  const shown = (current ? [current, ...history] : history).slice(0, 6);
  // 搜索结果在 server/utils/meting 里缓存 24 小时，轮询不会重复搜索
  const tracks = await Promise.all(shown.map(toTrack));
  const [first, ...rest] = tracks;

  return rememberLastGood(
    "listening",
    {
      now: first ? { ...first, playing: Boolean(current) } : null,
      recent: rest.slice(0, 5),
      profileUrl: `https://listenbrainz.org/user/${user}/`,
    },
    0
  );
});
