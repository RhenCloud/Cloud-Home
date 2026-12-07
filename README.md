# Cloud Home

RhenCloud 的个人主页与博客：<https://rhen.cloud>。基于 Nuxt 4，部署在 Cloudflare Pages。

设计风格「云上」：二次元 + 极简，亮 / 暗两种主题 × 天蓝 / 樱粉两种配色，全站使用 Maple Mono CN。

## 功能

| 页面               | 内容                                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| 首页               | 个人资料卡、最近文章、精选项目；侧栏「此刻」状态、时钟与天气（含访客时差）、社交链接                |
| 博客               | 按年归档、分类 / 标签筛选、文章页（目录、阅读进度、代码复制、图片放大、上下篇、评论）               |
| 搜索               | ⌘K / Ctrl+K / `/` 打开，构建时生成索引，中文模糊匹配                                                |
| 状态               | sleepy 在线状态、Discord（Lanyard）、正在听（ListenBrainz）、写代码（Hackatime）、GitHub 贡献热力图 |
| 关于               | Markdown 自我介绍、兴趣、技术栈、致谢；侧栏 Minecraft 皮肤 3D 展示、社交链接、PGP 公钥              |
| 项目 / 网站 / 友链 | 卡片网格；项目显示 GitHub ★；友链可弹窗申请或在评论区申请                                           |
| 相册               | 框架已就绪，数据来源可配置（见下文）                                                                |
| 赞助               | 链接、扫码（图片或现场生成二维码）、加密货币地址                                                    |
| 留言               | giscus 评论（文章页、友链页共用）                                                                   |
| 其他               | 侧栏音乐播放器（网易云歌单）、全文 RSS、sitemap、每页 OG 分享图、404 页                             |

## 技术栈

- Nuxt 4 + Vue 3 + TypeScript（strict）
- 样式：手写 CSS + 设计 token（`app/assets/styles/`），Tailwind CSS v4 仅作少量工具类
- 内容：Nuxt Content v3（Markdown 文章，构建期 SQLite，线上 Cloudflare D1）
- SEO：@nuxtjs/seo（sitemap、robots、schema.org、OG 图）
- 包管理与脚本：Bun
- 部署：Cloudflare Pages（Nitro preset `cloudflare-pages`）

## 开发

```bash
bun install
bun run dev      # http://localhost:3000
bun run check    # lint → format:check → typecheck → build，提交前必须通过
```

本地验证 Cloudflare 构建：

```bash
NITRO_PRESET=cloudflare-pages bun run build
bunx wrangler pages dev dist --compatibility-flags nodejs_compat
```

## 目录

```text
app/
  config/          站点配置（按领域拆分，见下文）
  pages/           页面
  components/      组件（blog/ status/ music/ gallery/ content/ OgImage/ …）
  composables/     组合式函数
  assets/styles/   设计 token 与样式（theme.css 为唯一 token 来源）
  types/           类型（site.ts 配置，api.ts 接口响应）
content/
  posts/<slug>/index.md   文章
  about.md                关于页正文
server/
  api/             接口代理（第三方数据统一经服务端获取，密钥只在服务端）
  routes/          rss.xml、search.json
modules/           构建期模块（给文章图片补宽高）
scripts/og-font.ts 生成 OG 图字体子集（prebuild 自动运行）
scripts/site-font.ts 生成站点字体子集（prebuild / predev 自动运行）
public/            静态资源（头像、字体、二维码、_headers）
```

## 配置

所有配置在 `app/config/`，通过 `import { siteConfig } from "~/config"` 读取，结构由 `app/types/site.ts` 约束，关键字段在启动时由 `app/config/schema.ts` 校验。

| 文件             | 内容                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `profile.ts`     | 个人资料、社交链接、兴趣、技术栈、致谢、GitHub 用户名、时区与坐标（天气）、Minecraft 用户名 |
| `content.ts`     | 网站、项目、友链列表                                                                        |
| `site.config.ts` | 站点元信息、音乐播放器、Umami、评论（giscus）、页脚、额外 head 脚本                         |
| `nav.ts`         | 导航（rail / 手机标签栏 / 「更多」面板共用）                                                |
| `status.ts`      | 状态页模块顺序与宽度，各数据源用户名                                                        |
| `sponsor.ts`     | 赞助渠道（`enabled: false` 的不显示）                                                       |
| `gallery.ts`     | 相册数据来源：`static` 直接写在文件里，或 `json` 指向远程 manifest                          |

### 写文章

在 `content/posts/<slug>/index.md` 新建文件：

```markdown
---
published: true
title: 文章标题
description: 一句话摘要（用于列表、搜索、RSS、分享图）
date: 2026-01-01
updatedDate: 2026-01-02 # 可选
categories: ["Technology"]
tags: ["NixOS", "Linux"]
image: https://example.com/cover.png # 可选，封面
---
```

- `published: false` 的文章不会出现在列表、搜索、RSS、sitemap 中。
- 图片宽高在构建时自动读取，不用手写；徽章 / 统计卡这类不需要点击放大的图写成 `![alt](src){.badge}`。
- 分享图里的中文字体是子集，构建前会按文章标题自动重新生成。
- 网站正文字体也是子集（`public/fonts/maple-site`，收录全站用到的字）。本地构建时会自动更新，需要本机装有 Maple Mono NF CN（或用 `MAPLE_FONT_DIR` 指向字体目录）。Cloudflare 构建机上没有源字体，会沿用仓库里的子集，新文章里的新字暂时由字体分片补上；写完新文章后在本地跑一次 `bun run site-font` 并提交即可。

## 环境变量

在 Cloudflare Pages 项目设置或本地 `.env` 中配置（模板见 `.env.example`）：

| 变量                                                                  | 用途              |
| --------------------------------------------------------------------- | ----------------- |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_SECURE` | 友链申请邮件      |
| `SENDER_EMAIL` / `ADMIN_EMAIL`                                        | 发件人与收件人    |
| `NUXT_OG_IMAGE_SECRET`                                                | OG 图签名（可选） |

所有密钥只在服务端读取，不会下发到浏览器。状态页、天气、项目 ★ 等数据源均为公开接口，无需密钥。

页脚访问统计读自建 Umami 的公开分享链接（`site.config.ts` 里的 `umami.shareId`），不需要环境变量。

从旧版本升级时：`NUXT_UMAMI_API_KEY` / `NUXT_PUBLIC_UMAMI_API_KEY`、`NUXT_GITHUB_TOKEN`、`NUXT_WAKAPI_*`、`WAKATIME_API_*` 已不再使用，可以删除。

## 部署（Cloudflare Pages）

- 构建命令：`bun run build`，输出目录：`dist`
- 需要绑定 D1 数据库，binding 名为 `DB`（Nuxt Content 线上查询用）
- 兼容性标志：`nodejs_compat`
- `public/_headers` 负责字体缓存与 giscus 主题的跨域头

## 致谢

排名不分先后。

- [Nuxt](https://nuxt.com) 与 [Nuxt Content](https://content.nuxt.com)
- [Maple Mono](https://github.com/subframe7536/maple-font)：站点字体
- [Simple Icons](https://simpleicons.org) 与 [Lucide](https://lucide.dev)：图标
- [giscus](https://giscus.app)：评论
- [skinview3d](https://github.com/bs-community/skinview3d)：Minecraft 皮肤渲染
- [Meting API](https://github.com/metowolf/Meting)：网易云歌单与歌词
- [Open-Meteo](https://open-meteo.com)：天气
- [Netease Mini Player](https://github.com/numakkiyu/NeteaseMiniPlayer)：旧版音乐播放器，感谢它陪伴了第一版站点
- [Fuwari](https://github.com/saicaca/fuwari)、[Mizuki](https://github.com/matsuzaka-yuki/Mizuki)、[Clarity](https://github.com/L33Z22L11/blog-v3)：排版灵感

## 许可

代码以 MIT 许可发布；文章内容采用 CC BY-NC-SA 4.0。
