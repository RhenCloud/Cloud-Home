import { createError, defineEventHandler, getQuery, setResponseHeader } from "h3";
import type { LyricLine } from "~/types/api";
import { metingBases } from "~~/server/utils/meting";

const TIMEOUT_MS = 8000;
const TAG = /\[(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)\]/g;

/** 解析 LRC：一行可带多个时间标签；空行与纯标签行丢弃。 */
function parseLrc(text: string): LyricLine[] {
  const lines: LyricLine[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(TAG)];
    const body = raw.replace(TAG, "").trim();
    if (!stamps.length || !body) continue;
    for (const m of stamps) lines.push({ t: Number(m[1]) * 60 + Number(m[2]), text: body });
  }
  return lines.sort((a, b) => a.t - b.t);
}

/** 单曲歌词；拿不到时返回空数组（前端不显示歌词行）。 */
export default defineEventHandler(async (event): Promise<LyricLine[]> => {
  const id = String(getQuery(event).id ?? "");
  if (!/^\d{1,15}$/.test(id)) throw createError({ statusCode: 400, statusMessage: "Bad id" });

  for (const base of metingBases().bases) {
    try {
      const res = await fetch(`${base}?server=netease&type=lrc&id=${id}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) continue;
      const lines = parseLrc(await res.text());
      setResponseHeader(event, "Cache-Control", "public, max-age=86400");
      return lines;
    } catch (error) {
      console.warn("Meting lyric failed:", error);
    }
  }
  return [];
});
