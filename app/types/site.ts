import type { GalleryConfig } from "./gallery";
export interface PgpConfig {
  fingerprint: string;
  publicKey: string;
  keyUrl: string;
}

export interface ProfileChip {
  label: string;
  /** iconify 图标名，如 lucide:map-pin */
  icon: string;
  /** 强调色样式（至多一枚） */
  accent?: boolean;
}

export interface ProfileConfig {
  name: string;
  /** 中文名：与 name 并列出在资料头、关于页与文案里（SEO 靠 description / keywords 覆盖双语） */
  nameZh: string;
  title: string;
  avatar: string;
  /** 首页资料头横幅，public/ 下路径 */
  banner: string;
  /** 首页资料头标签 */
  chips: ProfileChip[];
  bio: string;
  email: string;
  pgp: PgpConfig;
  birthday: string;
  gender?: string;
  pronouns: string;
  location: string;
}

export interface SocialLink {
  name: string;
  url: string;
  /** 可选：显式指定 iconify 图标名，缺省时按 name 查内置映射 */
  icon?: string;
}

export interface AboutItem {
  title: string;
  desc: string;
  icon: string;
}

/** 技术栈条目：icon 用 Iconify 名（simple-icons 单色图标，跟随主题色）。 */
export type SkillItem = { name: string; icon: string };

export interface SkillGroup {
  title: string;
  items: SkillItem[];
}

/** 关于页「致谢」。 */
export type ThanksEntry = { name: string; url: string; desc: string };

/** 首页时钟与天气卡：站长所在地（IANA 时区 + 坐标，天气用 Open-Meteo，免密钥）。 */
export type LocaleConfig = {
  city: string;
  timeZone: string;
  latitude: number;
  longitude: number;
};

/** Minecraft 皮肤展示：正版用户名，皮肤与 Mojang 披风由服务端从 Mojang 拉取。 */
export type MinecraftConfig = { username: string };

export interface GithubConfig {
  username: string;
}

export interface SiteMetaConfig {
  title: string;
  description: string;
  keywords: string[];
  author: string;
  url: string;
  favicon: string;
  startDate: string;
  lang: string;
}

/** 侧栏迷你播放器 RailPlayer（DESIGN §8.9）：网易云歌单经 Meting API 获取。 */
export interface MusicConfig {
  enable: boolean;
  /** 网易云歌单 ID：music.163.com/#/playlist?id=<这里> */
  playlistId: string;
  /** Meting API 地址，服务端按顺序回退 */
  apiUrls: string[];
}

export interface UmamiConfig {
  enable: boolean;
  /** 统计脚本地址 */
  url: string;
  websiteId: string;
  /** Umami 实例根地址，页脚统计从这里读数 */
  apiBase: string;
  /** 公开分享链接 /share/<shareId> 的 id：页脚统计凭它换只读 token，不需要账号或 API Key */
  shareId: string;
}

/** 字段与 @giscus/vue 的 GiscusProps 对齐，可直接透传。 */
export interface GiscusConfig {
  repo: `${string}/${string}`;
  repoId: string;
  category: string;
  categoryId: string;
  mapping: "url" | "title" | "og:title" | "specific" | "number" | "pathname";
  reactionsEnabled: "0" | "1";
  emitMetadata: "0" | "1";
  inputPosition: "top" | "bottom";
}

export interface CommentsConfig {
  enable: boolean;
  giscus: GiscusConfig;
}

/** head 脚本注入项：src 外链或 innerHTML 内联二选一。 */
export interface HeadScript {
  src?: string;
  innerHTML?: string;
  charset?: string;
  async?: boolean;
  defer?: boolean;
  id?: string;
}

export interface HeaderConfig {
  scripts: HeadScript[];
}

/** footer 版权行：结构化数据替代 HTML 字符串，废除 v-html。 */
export interface FooterCopyright {
  year: number;
  owner: string;
  url: string;
}

export interface FooterConfig {
  beian: string;
  beianLink: string;
  copyright: FooterCopyright;
  hitokoto: {
    enable: boolean;
    type: string;
  };
}

/** 状态页模块（DESIGN §8.10 / §9.4）；顺序即显示顺序，span 为 12 栏中的宽度。 */
export type StatusModuleId = "sleepy" | "discord" | "listening" | "coding" | "github";

export type StatusModule = {
  id: StatusModuleId;
  span: number;
  enabled: boolean;
};

export type StatusConfig = {
  sleepy: { url: string };
  /** Lanyard 需要 Discord 用户 ID；留空则不显示 Discord 模块 */
  discord: { userId: string };
  listenbrainz: { user: string };
  hackatime: { user: string };
  modules: StatusModule[];
};

/** 赞助渠道（DESIGN §8.11，沿用 IACSPMM 的 payment.ts）；只展示 enabled 的项。 */
export type SponsorChannel = {
  id: string;
  label: string;
  icon: string;
  note?: string;
  enabled: boolean;
} & (
  | { type: "qrcode"; image?: string; qrcodeUrl?: string }
  | { type: "link"; url: string }
  | { type: "crypto"; symbol: string; address: string; network?: string; uriScheme?: string }
);

export type SponsorConfig = {
  intro: string;
  channels: SponsorChannel[];
};

export interface SiteEntry {
  name: string;
  desc: string;
  url: string;
}

export interface ProjectEntry {
  name: string;
  url: string;
  desc: string;
}

export interface FriendEntry {
  name: string;
  desc: string;
  url: string;
  avatar: string;
}

/**
 * 友链申请方式（friends 页「申请友链」按钮）：
 * - form：弹窗表单，服务端 SMTP 发信（server/api/send-mail）
 * - discord：同一弹窗表单，经服务端代理 POST 到 Discord webhook（URL 走 DISCORD_WEBHOOK_URL 环境变量，不落仓库）
 * - email：禁用表单，显示站长邮箱（防采集写法），由申请者自行发邮件
 */
export type FriendApplyConfig = {
  mode: "form" | "discord" | "email";
};

/** 导航链接：站内 `to` 与站外 `href` 二选一（DESIGN §7.1）。 */
export type NavLink = {
  label: string;
  /** Iconify 名，如 "lucide:house" */
  icon: string;
} & ({ to: string; href?: never } | { href: string; to?: never });

/** 导航分组：只有一层子项，不能再嵌套。 */
export type NavGroup = {
  label: string;
  icon: string;
  children: NavLink[];
};

export type NavItem = NavLink | NavGroup;

export interface NavConfig {
  items: NavItem[];
}

export interface SiteConfig {
  nav: NavConfig;
  profile: ProfileConfig;
  socialLinks: SocialLink[];
  about: AboutItem[];
  skills: SkillGroup[];
  thanks: ThanksEntry[];
  github: GithubConfig;
  minecraft: MinecraftConfig;
  locale: LocaleConfig;
  siteMeta: SiteMetaConfig;
  music: MusicConfig;
  umami: UmamiConfig;
  comments: CommentsConfig;
  header: HeaderConfig;
  footer: FooterConfig;
  sites: SiteEntry[];
  projects: ProjectEntry[];
  friends: FriendEntry[];
  friendApply: FriendApplyConfig;
  status: StatusConfig;
  sponsor: SponsorConfig;
  gallery: GalleryConfig;
}
