import { defineEventHandler } from "h3";
import { siteConfig } from "~/config";
import { proxyGetJson } from "~~/server/utils/proxy";
import { rememberLastGood } from "~~/server/utils/last-good";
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

function toTrack(l: LBListen): ListenTrack {
  const m = l.track_metadata;
  const caa = m.mbid_mapping;
  return {
    title: m.track_name,
    artist: m.artist_name,
    album: m.release_name || null,
    // 未完成 MBID 匹配的提交没有封面，前端回落到占位
    cover:
      caa?.caa_release_mbid && caa.caa_id
        ? `https://coverartarchive.org/release/${caa.caa_release_mbid}/${caa.caa_id}-250.jpg`
        : null,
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
  const recent = listens.map(toTrack);
  const now = current
    ? { ...toTrack(current), playing: true }
    : recent[0]
      ? { ...recent[0], playing: false }
      : null;

  return rememberLastGood(
    "listening",
    {
      now,
      recent: (current ? recent : recent.slice(1)).slice(0, 5),
      profileUrl: `https://listenbrainz.org/user/${user}/`,
    },
    0
  );
});
