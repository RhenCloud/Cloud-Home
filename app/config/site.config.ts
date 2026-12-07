import type {
  CommentsConfig,
  FooterConfig,
  HeaderConfig,
  MusicConfig,
  SiteMetaConfig,
  UmamiConfig,
} from "~/types/site";

export const siteMeta = {
  title: "泠云的幻想乡",
  description: "泠云（RhenCloud）的个人主页，分享技术、生活、兴趣。",
  keywords: ["泠云", "RhenCloud", "Technology", "Blog", "Development", "Programming"],
  author: "泠云（RhenCloud）",
  url: "https://rhen.cloud",
  favicon: "/favicon.svg", // public/favicon.svg
  startDate: "2025-12-06",
  lang: "zh-CN",
} satisfies SiteMetaConfig;

/** 侧栏播放器：歌单与歌词由服务端经 Meting API 获取（浏览器直连这些 API 会被 CORS 拦下）。 */
export const music = {
  enable: true,
  // 歌单 ID：从网易云音乐链接获取，如 https://music.163.com/#/playlist?id=14273792576
  playlistId: "14366453940",
  // 按顺序尝试，前一个失败或返回空才用下一个（歌单、歌词、状态页封面搜索共用）
  apiUrls: [
    "https://meting-api.wangcy.site/api",
    "https://api.qijieya.cn/meting/",
    "https://www.bilibili.uno/api",
  ],
} satisfies MusicConfig;

export const umami = {
  enable: true,
  url: "https://umami.rhen.cloud/script.js",
  websiteId: "4b5250bd-335e-4d90-a22b-f8c326214824",
  apiBase: "https://umami.rhen.cloud",
  // Umami 后台 → 网站 → 分享链接，取 /share/ 后面那段；留空则页脚不显示统计
  shareId: "dx9cnT1UPwc41gWI",
} satisfies UmamiConfig;

/**
 * 评论（giscus，基于 GitHub Discussions）。留言页与每篇文章底部共用；mapping=pathname 即一个路径一条讨论。
 * 主题不在这里配：CommentSection 按站点亮暗 / 配色加载 public/css/giscus/*.css。
 */
export const comments = {
  enable: true,
  // twikoo: {
  //     url: "https://twikoo.rhen.cloud",
  // },
  giscus: {
    repo: "RhenCloud/Cloud-Home",
    repoId: "R_kgDOQjx8rQ",
    category: "Announcements",
    categoryId: "DIC_kwDOQjx8rc4Cz4Qb",
    mapping: "pathname",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "bottom",
  },
} satisfies CommentsConfig;

/** 额外注入 <head> 的脚本（src 外链或 innerHTML 二选一）。统计用 Umami，这里暂时为空。 */
export const header = {
  scripts: [],
} satisfies HeaderConfig;

export const footer = {
  beian: "津ICP备2025039003号-1",
  beianLink: "https://beian.miit.gov.cn/",
  copyright: {
    year: 2025,
    owner: "RhenCloud",
    // 指回首页：站内链接用相对路径，否则 link checker 会报 absolute-site-urls
    url: "/",
  },
  hitokoto: {
    enable: true,
    type: "a&b&c&d&j",
  },
} satisfies FooterConfig;
