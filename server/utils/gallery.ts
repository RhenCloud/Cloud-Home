import { z } from "zod";
import { siteConfig } from "~/config";
import type { AlbumSummary, GalleryManifest, Photo } from "~/types/gallery";
import { rememberLastGood } from "~~/server/utils/last-good";

const UPSTREAM_TIMEOUT_MS = 8000;

/** 远程 manifest 的结构校验：不信任外部数据，字段错了宁可整体失败。 */
const manifestSchema = z.object({
  albums: z.array(
    z.object({
      slug: z.string().regex(/^[\w-]+$/, "slug 只能包含字母、数字、- 与 _"),
      title: z.string().min(1),
      cover: z.string().optional(),
      description: z.string().optional(),
    })
  ),
  photos: z.array(
    z.object({
      src: z.string().min(1),
      thumb: z.string().optional(),
      width: z.number().positive(),
      height: z.number().positive(),
      takenAt: z.string().optional(),
      location: z.string().optional(),
      caption: z.string().optional(),
      album: z.string().min(1),
      placeholder: z.string().optional(),
    })
  ),
});

async function loadJson(url: string): Promise<GalleryManifest | null> {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    const res = await fetch(parsed, { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
    if (!res.ok) {
      console.warn(`Gallery manifest upstream: ${res.status}`);
      return null;
    }
    const result = manifestSchema.safeParse(await res.json());
    if (!result.success) {
      console.warn("Gallery manifest invalid:", result.error.issues.slice(0, 3));
      return null;
    }
    return result.data;
  } catch (error) {
    console.warn("Gallery manifest fetch failed:", error);
    return null;
  }
}

/**
 * 按配置的 source 取相册清单。新增来源时在这里加一个分支，返回 GalleryManifest 即可；
 * 返回 null 表示来源暂时不可用（会沿用最近一次成功结果，最长 1 小时）。
 */
export async function loadGallery(): Promise<GalleryManifest | null> {
  const { source } = siteConfig.gallery;
  if (source.type === "static") {
    return { albums: siteConfig.gallery.albums, photos: siteConfig.gallery.photos };
  }
  return rememberLastGood("gallery", await loadJson(source.url), 3_600_000);
}

/** takenAt 倒序，没有日期的排在最后，保持原有相对顺序。 */
export function sortPhotos(photos: Photo[]): Photo[] {
  return photos
    .map((p, i) => ({ p, i, t: p.takenAt ? Date.parse(p.takenAt) || 0 : 0 }))
    .sort((a, b) => b.t - a.t || a.i - b.i)
    .map((x) => x.p);
}

/** 汇总相册：张数、最近日期、封面（未指定时取最新一张的缩略图）。 */
export function summarize(manifest: GalleryManifest): AlbumSummary[] {
  return manifest.albums.map((album) => {
    const photos = sortPhotos(manifest.photos.filter((p) => p.album === album.slug));
    const latest = photos[0];
    const coverPhoto = album.cover ? photos.find((p) => p.src === album.cover) : latest;
    return {
      slug: album.slug,
      title: album.title,
      description: album.description ?? null,
      cover: album.cover ?? (latest ? (latest.thumb ?? latest.src) : null),
      coverPlaceholder: coverPhoto?.placeholder ?? null,
      count: photos.length,
      updatedAt: photos.find((p) => p.takenAt)?.takenAt ?? null,
    };
  });
}
