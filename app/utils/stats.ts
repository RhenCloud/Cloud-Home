import type { LangStat } from "~/types/api";

const LANG_PALETTE = ["#7cc1ff", "#6bdba6", "#ffd166", "#f497da", "#9b8cfc", "#5ce1e6", "#ffa3a3"];

/** 按语言在列表中的位次取色，保证同一语言颜色稳定。 */
export const langColor = (name: string, languages: LangStat[]): string => {
  const idx = languages.findIndex((l) => l.name === name);
  return LANG_PALETTE[(idx >= 0 ? idx : 0) % LANG_PALETTE.length] as string;
};

export const langBarStyle = (lang: LangStat, languages: LangStat[]) => ({
  width: `${Math.max(8, lang.percent ?? 0)}%`,
  background: langColor(lang.name, languages),
});

export const formatSecondsAsTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};
