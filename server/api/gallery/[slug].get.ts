import { createError, defineEventHandler, getRouterParam, setResponseHeader } from "h3";
import type { AlbumDetail } from "~/types/gallery";
import { loadGallery, sortPhotos, summarize } from "~~/server/utils/gallery";

/** 单个相册与照片（按拍摄时间倒序）。 */
export default defineEventHandler(async (event): Promise<AlbumDetail> => {
  const slug = getRouterParam(event, "slug");
  const manifest = await loadGallery();
  if (!manifest) throw createError({ statusCode: 503, statusMessage: "Gallery unavailable" });

  const album = summarize(manifest).find((a) => a.slug === slug);
  if (!album) throw createError({ statusCode: 404, statusMessage: "Album not found" });

  setResponseHeader(event, "Cache-Control", "public, max-age=300");
  return { album, photos: sortPhotos(manifest.photos.filter((p) => p.album === slug)) };
});
