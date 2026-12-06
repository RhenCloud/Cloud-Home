import type { DiscordStatus, StatusTone } from "~/types/api";

/** Discord 在线状态 → 状态点色调与文字（状态点不能只靠颜色，§11）。 */
export const PRESENCE: Record<DiscordStatus["presence"], { tone: StatusTone; label: string }> = {
  online: { tone: "ok", label: "在线" },
  idle: { tone: "warn", label: "离开" },
  dnd: { tone: "danger", label: "勿扰" },
  offline: { tone: "muted", label: "离线" },
};

/** 状态点 class；muted 用 .dot 默认灰色。 */
export const dotClass = (tone: StatusTone): string =>
  tone === "muted" ? "dot" : `dot dot--${tone}`;

/** 按设备名猜图标，猜不到当作笔记本。 */
export function deviceIcon(name: string): string {
  const n = name.toLowerCase();
  if (/phone|pixel|android|xiaomi|redmi|oneplus|galaxy|手机/.test(n)) return "lucide:smartphone";
  if (/pad|tab|平板/.test(n)) return "lucide:tablet";
  if (/desktop|pc|台式|tower/.test(n)) return "lucide:monitor";
  return "lucide:laptop";
}
