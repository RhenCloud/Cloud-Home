/** 自有 /api/* 代理端点的响应契约（前端消费侧）。 */

/* ---------------- 共享 ---------------- */

export interface LangStat {
  name: string;
  percent?: number;
  count?: number;
}

/* ---------------- /api/github ---------------- */

/** 服务端聚合仓库语言后的原始载荷。 */
export interface GithubLanguagesDTO {
  languages: LangStat[];
}

/** 下发给 StatsSection 的完整 GitHub 视图（heatmap 由前端拼接）。 */
export interface GithubStats {
  username: string;
  heatmapUrl: string;
  languages?: LangStat[];
}

/* ---------------- /api/wakatime（Wakapi 的 WakaTime v1 兼容层） ---------------- */

/**
 * 字段与 wakatime.com 官方一致（由 Wakapi compat 层原样透传）。
 * 注意：days_including_holidays 是"区间总天数"（周=7，all-time=自首次活动以来的跨度），
 * 并非真正的活跃天数，UI 标签按"统计天数"呈现。
 */
export interface WakaStatsDTO {
  from?: string;
  to?: string;
  total_seconds?: number;
  daily_average?: number;
  days_including_holidays?: number;
  languages?: LangStat[];
}

export interface WakatimeResponse {
  weekly: WakaStatsDTO | null;
  allTime: WakaStatsDTO | null;
}

/* ---------------- /api/status/*（状态页，DESIGN §8.10） ----------------
 * 上游失败时端点返回 null（前端显示失败态）；空数组表示「无数据」。 */

export type StatusTone = "ok" | "warn" | "danger" | "muted";

export type SleepyDevice = { id: string; name: string; app: string | null; using: boolean };

export type SleepyStatus = {
  name: string;
  desc: string;
  tone: StatusTone;
  devices: SleepyDevice[];
  /** 上游最后一次上报，毫秒时间戳 */
  updatedAt: number | null;
};

export type DiscordActivity = {
  name: string;
  details: string | null;
  state: string | null;
  /** 开始时间（毫秒），用于「已持续」 */
  start: number | null;
  image: string | null;
  kind: "game" | "listening" | "watching" | "other";
};

export type DiscordStatus = {
  name: string;
  username: string;
  avatar: string | null;
  presence: "online" | "idle" | "dnd" | "offline";
  custom: string | null;
  activities: DiscordActivity[];
};

export type ListenTrack = {
  title: string;
  artist: string;
  album: string | null;
  cover: string | null;
  /** 收听时间（毫秒）；正在播放时为 null */
  at: number | null;
};

export type ListeningStatus = {
  now: (ListenTrack & { playing: boolean }) | null;
  recent: ListenTrack[];
  profileUrl: string;
};

export type CodingLanguage = {
  name: string;
  seconds: number;
  percent: number;
  color: string | null;
};

export type CodingStatus = {
  range: "7d" | "all";
  totalSeconds: number;
  dailyAverage: number;
  /** 最多 6 项按时长降序，"Other" 固定排最后 */
  languages: CodingLanguage[];
};

/* ---------------- /api/music/*（RailPlayer） ---------------- */

export type MusicTrack = {
  /** 网易云歌曲 ID */
  id: string;
  title: string;
  artist: string;
  cover: string | null;
  /** 音频地址（Meting 的跳转地址，<audio> 直接可用） */
  url: string;
};

export type LyricLine = { t: number; text: string };

/* ---------------- /api/stats（Umami 代理） ---------------- */

export interface UmamiStatsDTO {
  pageviews: number;
  visitors: number;
}
