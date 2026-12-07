/** 自有 /api/* 代理端点的响应契约（前端消费侧）。 */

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
  /** 优先 Cover Art Archive（MBID 已匹配）；没有时用网易云搜索到的封面 */
  cover: string | null;
  /** 网易云歌曲页；在网易云搜不到同一首歌时退回到搜索页 */
  neteaseUrl: string;
  /** 是否精确匹配到网易云上的这首歌（false 时 neteaseUrl 是搜索页） */
  neteaseMatched: boolean;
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

/** 柱状图一根柱子：7 天视图按日，全部视图按月。 */
export type CodingBar = {
  /** YYYY-MM-DD 或 YYYY-MM */
  key: string;
  /** 柱子下方的短标签：「一」「12月」 */
  label: string;
  seconds: number;
  /** 今天 / 本月 */
  current: boolean;
};

export type CodingStatus = {
  range: "7d" | "all";
  /** 7d：近 7 天合计；all：有记录以来累计 */
  totalSeconds: number;
  dailyAverage: number;
  bars: CodingBar[];
  /** 最多 5 项按时长降序，"Other" 固定排最后 */
  languages: CodingLanguage[];
};

/* ---------------- /api/status/github ---------------- */

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

export type GithubContributions = {
  username: string;
  /** 过去一年的贡献总数 */
  total: number;
  /** 按日期升序，约 365 天 */
  days: ContributionDay[];
  profileUrl: string;
};

/* ---------------- /search.json（站内搜索） ---------------- */

export type SearchDoc = {
  path: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  category: string | null;
  /** 正文纯文本（不含代码块），截断到一定长度 */
  body: string;
};

/* ---------------- /api/projects ---------------- */

/** 以仓库地址为 key 的 GitHub 仓库信息；非 GitHub 或取不到的项目不在其中。 */
export type RepoStats = Record<string, { stars: number; language: string | null }>;

/* ---------------- /api/weather ---------------- */

export type Weather = {
  /** °C，取整 */
  temp: number;
  feelsLike: number;
  humidity: number;
  /** WMO 天气代码 */
  code: number;
  isDay: boolean;
};

/* ---------------- /api/minecraft ---------------- */

export type MinecraftSkin = {
  name: string;
  uuid: string;
  /** https 皮肤贴图（textures.minecraft.net，允许跨域） */
  skin: string;
  model: "default" | "slim";
  /** Mojang 官方披风，没有时为 null */
  cape: string | null;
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
