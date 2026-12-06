/** 相册数据契约（DESIGN §8.8）。图片放哪、怎么接，由 GalleryConfig.source 决定。 */

export type Photo = {
  /** 原图或 CDN 地址 */
  src: string;
  /** 缩略图，缺省用 src */
  thumb?: string;
  /** 原始宽高：用于占位与等高行排版（必填，避免布局跳动） */
  width: number;
  height: number;
  /** ISO 日期 */
  takenAt?: string;
  location?: string;
  caption?: string;
  /** 所属相册 slug */
  album: string;
  /** 占位：CSS 颜色（#a3b8cc）或小图 data URL */
  placeholder?: string;
};

export type Album = {
  slug: string;
  title: string;
  /** 封面地址；缺省用相册里最新的一张 */
  cover?: string;
  description?: string;
};

/** 相册清单：静态配置与远程 manifest 都是这个形状。 */
export type GalleryManifest = {
  albums: Album[];
  photos: Photo[];
};

/**
 * 数据来源：
 * - static：直接读 app/config/gallery.ts 里的 albums / photos
 * - json：服务端拉取远程 manifest（同 GalleryManifest 结构），比如放在对象存储上的 gallery.json
 */
export type GallerySource = { type: "static" } | { type: "json"; url: string };

export type GalleryConfig = GalleryManifest & { source: GallerySource };

/* ---------------- /api/gallery 响应 ---------------- */

export type AlbumSummary = {
  slug: string;
  title: string;
  description: string | null;
  cover: string | null;
  coverPlaceholder: string | null;
  count: number;
  /** 最近一张照片的 takenAt，没有日期时为 null */
  updatedAt: string | null;
};

export type AlbumDetail = {
  album: AlbumSummary;
  /** 按 takenAt 倒序 */
  photos: Photo[];
};
