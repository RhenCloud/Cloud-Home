import type { Photo } from "~/types/gallery";
import { formatDate } from "~/utils/format";

/** placeholder 既可以是颜色也可以是小图，统一转成可用于 background 的值。 */
export function placeholderCss(placeholder: string | null | undefined): string | undefined {
  if (!placeholder) return undefined;
  return /^(data:|https?:|\/)/.test(placeholder) ? `url("${placeholder}")` : placeholder;
}

/** 悬停条与灯箱信息栏共用的元信息：日期 · 地点。 */
export function photoMeta(photo: Photo): string[] {
  return [photo.takenAt ? formatDate(photo.takenAt) : "", photo.location ?? ""].filter(Boolean);
}
