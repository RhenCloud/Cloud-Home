/** WMO 天气代码 → 中文状况与 lucide 图标（夜间晴 / 少云换月亮）。 */
export function describeWeather(code: number, isDay: boolean): { label: string; icon: string } {
  const sun = isDay ? "lucide:sun" : "lucide:moon";
  const partly = isDay ? "lucide:cloud-sun" : "lucide:cloud-moon";
  if (code === 0) return { label: "晴", icon: sun };
  if (code === 1) return { label: "晴间多云", icon: partly };
  if (code === 2) return { label: "多云", icon: partly };
  if (code === 3) return { label: "阴", icon: "lucide:cloud" };
  if (code === 45 || code === 48) return { label: "雾", icon: "lucide:cloud-fog" };
  if (code >= 51 && code <= 57) return { label: "毛毛雨", icon: "lucide:cloud-drizzle" };
  if (code === 66 || code === 67) return { label: "冻雨", icon: "lucide:cloud-hail" };
  if (code >= 61 && code <= 65)
    return { label: code === 65 ? "大雨" : "雨", icon: "lucide:cloud-rain" };
  if (code >= 80 && code <= 82) return { label: "阵雨", icon: "lucide:cloud-rain-wind" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { label: "雪", icon: "lucide:cloud-snow" };
  if (code >= 95) return { label: "雷雨", icon: "lucide:cloud-lightning" };
  return { label: "—", icon: "lucide:cloud" };
}

/** 某时区在给定时刻相对 UTC 的分钟偏移（处理夏令时）。 */
export function zoneOffsetMinutes(timeZone: string, at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(at);
  const n = (t: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((p) => p.type === t)?.value ?? 0);
  const asUtc = Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"));
  return Math.round((asUtc - Math.floor(at.getTime() / 60_000) * 60_000) / 60_000);
}

/** 「比你快 1 小时」「比你慢 30 分钟」；没有时差返回 null。 */
export function describeOffset(diffMinutes: number): string | null {
  if (diffMinutes === 0) return null;
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const span = [h ? `${h} 小时` : "", m ? `${m} 分钟` : ""].filter(Boolean).join(" ");
  return `比你${diffMinutes > 0 ? "快" : "慢"} ${span}`;
}

/** UTC+8 / UTC-3:30 */
export function formatUtcOffset(minutes: number): string {
  const sign = minutes >= 0 ? "+" : "-";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}
