import { createError, defineEventHandler, setResponseHeader } from "h3";
import type { AlbumSummary } from "~/types/gallery";
import { loadGallery, summarize } from "~~/server/utils/gallery";

/** 相册列表；来源不可用时 503，前端显示失败态。 */
export default defineEventHandler(async (event): Promise<AlbumSummary[]> => {
  const manifest = await loadGallery();
  if (!manifest) throw createError({ statusCode: 503, statusMessage: "Gallery unavailable" });
  setResponseHeader(event, "Cache-Control", "public, max-age=300");
  return summarize(manifest);
});
