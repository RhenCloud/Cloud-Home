import { siteConfig } from "~/config";
import { memo } from "~~/server/utils/memo";

const TIMEOUT_MS = 6000;

/** Meting API 基础地址与主机白名单，均来自服务端配置（不接受客户端输入）。 */
export function metingBases(): { bases: string[]; hosts: string[] } {
  const bases: string[] = [];
  const hosts: string[] = [];
  for (const raw of siteConfig.music.apiUrls) {
    try {
      const url = new URL(raw);
      if (url.protocol !== "https:") continue;
      bases.push(raw.replace(/\/$/, ""));
      hosts.push(url.hostname);
    } catch {
      console.warn("Meting apiUrl invalid, skipped");
    }
  }
  return { bases, hosts };
}

/**
 * 不同 Meting 实现字段名不一样：
 * - metowolf/Meting：title / author / pic（网易云图片直链）
 * - 部分自建实例：name / artist / pic（指向自身 ?type=pic 的跳转地址）
 */
export type MetingSong = {
  title?: string;
  name?: string;
  author?: string;
  artist?: string;
  pic?: string;
  url?: string;
  lrc?: string;
};

export type NeteaseSong = {
  id: string;
  title: string;
  artist: string;
  /** 160px 封面；Meting 返回的是跳转地址时原样使用 */
  cover: string | null;
};

/** 从 url / lrc 字段里取网易云歌曲 ID */
export const songIdOf = (s: MetingSong): string | null =>
  (s.url ?? s.lrc ?? "").match(/[?&]id=(\d+)/)?.[1] ?? null;

export function neteaseCover(pic: string | undefined): string | null {
  if (!pic) return null;
  const https = pic.replace(/^http:/, "https:");
  // 网易云图片直链可以加 param 取缩略图；Meting 自身的 ?type=pic 跳转地址不能再拼参数。
  // 封面最大显示 64px（播放面板），取 2× 的 128
  return /music\.126\.net\//.test(https) && !https.includes("?") ? `${https}?param=128y128` : https;
}

export function normalizeSong(s: MetingSong): NeteaseSong | null {
  const id = songIdOf(s);
  if (!id) return null;
  return {
    id,
    title: s.title || s.name || "",
    artist: s.author || s.artist || "",
    cover: neteaseCover(s.pic),
  };
}

/**
 * 按顺序请求各 Meting API，第一个返回非空数组的结果胜出（多实例降级）。
 * query 为 Meting 的查询参数（server / type / id）。
 */
export async function metingFetch(query: Record<string, string>): Promise<MetingSong[] | null> {
  const { bases } = metingBases();
  const qs = new URLSearchParams(query).toString();
  for (const base of bases) {
    try {
      const res = await fetch(`${base}?${qs}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) continue;
      const data: unknown = await res.json().catch(() => null);
      if (Array.isArray(data) && data.length) return data as MetingSong[];
    } catch {
      // 换下一个实例
    }
  }
  return null;
}

/** 比较用的规范化：去空白、全半角括号与常见分隔符，转小写 */
const norm = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[\s()（）[\]【】·・\-_—–'"“”‘’!！?？.,，。]/g, "");

/** 歌手拆成集合（「/」「、」「&」「,」「feat.」分隔） */
const artistsOf = (s: string): string[] =>
  s
    .split(/\s*(?:\/|、|&|,|，|;|；|\bfeat\.?|\bft\.?)\s*/i)
    .map(norm)
    .filter(Boolean);

/**
 * 在搜索结果里找同一首歌：标题规范化后相同，且至少有一位歌手相同。
 * 宁可找不到，也不要跳到另一首同名歌。
 */
function pickMatch(results: MetingSong[], title: string, artist: string): NeteaseSong | null {
  const t = norm(title);
  const wanted = new Set(artistsOf(artist));
  for (const r of results) {
    const song = normalizeSong(r);
    if (!song || norm(song.title) !== t) continue;
    if (!wanted.size || artistsOf(song.artist).some((a) => wanted.has(a))) return song;
  }
  return null;
}

/**
 * 用「歌名 + 歌手」在网易云搜索并匹配一首歌。结果（含未命中）缓存 24 小时，
 * 同一首歌不会因为状态页轮询反复搜索。
 */
export async function findNeteaseSong(title: string, artist: string): Promise<NeteaseSong | null> {
  const key = `netease-search:${norm(title)}|${norm(artist)}`;
  // memo 不缓存 null，所以包一层：搜到但没匹配上也要缓存；只有所有实例都请求失败时才不缓存、下次重试
  const hit = await memo(key, 86_400_000, async () => {
    const firstArtist = artist.split(/\s*[/、&,，]\s*/)[0] ?? "";
    const results = await metingFetch({
      server: "netease",
      type: "search",
      id: `${title} ${firstArtist}`.trim(),
    });
    return results ? { song: pickMatch(results, title, artist) } : null;
  });
  return hit?.song ?? null;
}
