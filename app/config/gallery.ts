import type { GalleryConfig } from "~/types/gallery";

/**
 * 相册（DESIGN §8.8）。目前只有框架，没有照片时 /album 显示空状态。
 *
 * 接入方式二选一：
 * 1. static：直接在下面的 albums / photos 里写数据；
 * 2. json：把 source 改为 { type: "json", url: "https://…/gallery.json" }，
 *    远程文件结构同 GalleryManifest（{ albums, photos }），服务端拉取、校验并缓存。
 * 想接别的来源（对象存储列目录、Immich 等）时，在 server/utils/gallery.ts 的 loadGallery 里加一个分支。
 *
 * 这里用类型标注而非 satisfies：后者会把 source 收窄成字面量，切换来源的分支就无法通过类型检查。
 */
export const gallery: GalleryConfig = {
  source: { type: "static" },
  albums: [],
  photos: [],
};
