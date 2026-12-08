import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineNuxtConfig } from "nuxt/config";
import { siteConfig } from "./app/config";
import { assertSiteConfig } from "./app/config/schema";
import type { HeadScript } from "./app/types/site";
import tailwindcss from "@tailwindcss/vite";

// siteConfig 构建期校验：配置写错时 build / dev 直接失败（不放在 app/config 里，避免 zod 进客户端包）
assertSiteConfig(siteConfig);

// cn-font-split 产物：每个字重一份 result.css + 若干 ≤100KB 的 woff2 分片。
// 只用 400 / 700 两个字重：每多一个字重就多一整套中文分片。
// 站内文字由 public/fonts/maple-site 的子集负责（scripts/site-font.ts 生成），分片只给动态内容兜底。
// result.css 以 media=print 引入：不阻塞首屏，@font-face 规则也不生效，只当作分片清单，
// 由 app/plugins/font-ready.client.ts 读取后与子集一起用 JS 启用。
// 不预载任何字体：首屏先用系统等宽字体，预载只会在手机上和首屏大图、CSS 抢带宽。
const mapleFontLinks = [
  ...[400, 700].map((w) => ({
    rel: "stylesheet" as const,
    href: `/fonts/maple/${w}/result.css`,
    media: "print",
    "data-maple": "",
  })),
];

export default defineNuxtConfig({
  compatibilityDate: "2025-12-12",
  srcDir: "app",

  modules: [
    "@nuxt/ui",
    "@nuxt/image",
    "@nuxt/eslint",
    "@nuxtjs/robots",
    "@nuxtjs/sitemap",
    "@nuxt/icon",
    "@nuxtjs/seo",
    "@nuxt/fonts",
    "@nuxt/content",
  ],

  // 博客文章存放在 content/posts，路径与旧博客保持一致（/posts/<slug>）
  content: {
    // 构建 / 预渲染用的本地库改用 Node 内置的 node:sqlite。
    // 默认的 better-sqlite3 是原生模块，会被打进 Cloudflare Worker（模块顶层调用 require），
    // 部署时报「require is not defined」；线上实际查询走 D1（cloudflare 预设自动切换）。
    experimental: { sqliteConnector: "native" },
    build: {
      markdown: {
        toc: { depth: 3 },
        highlight: {
          theme: { default: "github-light", dark: "github-dark" },
          langs: [
            "bash",
            "c",
            "python",
            "js",
            "ts",
            "json",
            "powershell",
            "fish",
            "ini",
            "yaml",
            "diff",
          ],
        },
      },
    },
  },

  // 站内图片（头像、横幅等）在预渲染时按尺寸生成 webp 静态文件（Cloudflare 上默认会退化成不处理）。
  // 外链图（img.rhen.cloud）不经过处理，只由 modules/content-image-size.ts 补宽高。
  image: {
    // dev 下没有预渲染产物，用 ipx 实时处理；构建时生成静态文件
    provider: process.env.NODE_ENV === "production" ? "ipxStatic" : "ipx",
    format: ["webp"],
    quality: 82,
    densities: [1, 2],
  },

  icon: {
    provider: "iconify",
    collections: ["lucide", "simple-icons"],
    // css mask 模式下 :color 无法作用于图标本体（mask 只认背景色），
    // 品牌彩色图标需要内联 svg 渲染
    mode: "svg",
  },

  fonts: {
    families: [
      // 仅供 OG 图：Noto Sans SC 的子集（public/fonts/og，scripts/og-font.ts 在构建前生成）。
      // 不能用 Google 上的完整字体：10MB+ 的字体塞进 takumi wasm，Cloudflare 构建机会 OOM。
      // 站点正文字体 Maple Mono CN 自托管于 public/fonts/maple（见 app.head.link）。
      { name: "Noto Sans SC OG", provider: "local", weights: [400], global: true },
    ],
  },

  // 结构化数据：站点身份是个人（文章作者、WebSite.publisher 都指向这里）
  schemaOrg: {
    identity: {
      type: "Person",
      name: siteConfig.siteMeta.author,
      url: siteConfig.siteMeta.url,
      image: `${siteConfig.siteMeta.url}${siteConfig.profile.avatar}`,
      sameAs: siteConfig.socialLinks.map((l) => l.url).filter((u) => u.startsWith("https://")),
    },
  },

  ogImage: {
    // 全站默认分享图在 app/app.vue 里用 defineOgImage("Cloud") 声明，模板见 app/components/OgImage/Cloud.takumi.vue
    security: {
      // 仅从环境变量读取；未配置时由 nuxt-og-image 自行生成（不落仓库明文）
      secret: process.env.NUXT_OG_IMAGE_SECRET || undefined,
    },
  },

  // 禁用 Vue Router 的非关键警告
  vue: {
    compilerOptions: {
      isCustomElement: (tag) => tag.startsWith("ion-"),
    },
  },

  // @nuxt/ui 会注册一套带 Tailwind 类的 Prose 组件，覆盖 @nuxtjs/mdc 的朴素版本。
  // 正文排版统一由 prose.css 与 components/content/Prose*.vue 负责：同名组件在此之前已被去重，
  // 所以把 UI 版本改指回 mdc 的同名文件；mdc 没有的（Callout、Tabs 等）保持原样。
  hooks: {
    "components:extend"(components) {
      const uiProse = /[\\/]@nuxt[\\/]ui[\\/].*[\\/]components[\\/]prose[\\/]/;
      const mdcDir = fileURLToPath(
        new URL("./node_modules/@nuxtjs/mdc/dist/runtime/components/prose/", import.meta.url)
      );
      for (const c of components) {
        if (!uiProse.test(c.filePath)) continue;
        const mdcFile = `${mdcDir}${c.pascalName}.vue`;
        if (existsSync(mdcFile)) {
          c.filePath = mdcFile;
          c.shortPath = mdcFile;
        }
      }
    },
  },

  // Tailwind CSS 集成
  css: ["~/styles.global.css"],

  vite: {
    plugins: [tailwindcss()],
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 1000,
    },
  },

  postcss: {
    plugins: {
      "@tailwindcss/postcss": {},
    },
  },

  routeRules: {
    "/": { prerender: true },
    "/about": { isr: 3600 },
    "/sites": { prerender: true },
    "/projects": { prerender: true },
    "/friends": { prerender: true },
    "/archive": { prerender: true },
    "/tags": { prerender: true },
    "/categories": { prerender: true },
    "/posts/**": { prerender: true },
    "/tags/**": { prerender: true },
    "/categories/**": { prerender: true },
    "/rss.xml": { prerender: true },
    "/search.json": { prerender: true },
    // robots.txt / sitemap.xml 预渲染成静态文件：线上 CDN 不会把这两个路径转给服务端（之前 robots.txt 404）
    "/robots.txt": { prerender: true },
    // 实时数据 / 评论框，几乎没有可索引的正文：noindex，并自动从 sitemap 排除
    "/status": { robots: false },
    "/comments": { robots: false },
    "/sitemap.xml": { prerender: true },
    // giscus iframe 跨域加载自定义主题与字体；线上静态资源由 public/_headers 负责，这里管 dev / node 预设
    "/css/giscus/**": { headers: { "access-control-allow-origin": "*" } },
    "/fonts/maple/**": { headers: { "access-control-allow-origin": "*" } },
  },

  robots: {
    groups: [
      { userAgent: ["GPTBot", "ChatGPT-User"], disallow: ["/"] },
      // 邮箱跳转（utils/email.ts）：规矩的爬虫不要去请求
      { userAgent: ["*"], disallow: ["/api/b64email/"] },
    ],
  },

  sitemap: {
    zeroRuntime: true,
  },

  app: {
    head: {
      htmlAttrs: { lang: siteConfig.siteMeta.lang },
      charset: "utf-8",
      viewport: "width=device-width,initial-scale=1,maximum-scale=5",
      title: siteConfig.siteMeta.title,
      titleTemplate: `%s - ${siteConfig.siteMeta.title}`,
      script: [
        // 防闪烁：首帧渲染前同步 data-theme / data-palette（必须最先执行）
        {
          innerHTML:
            'var d=document.documentElement;try{d.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.dataset.palette=localStorage.getItem("palette")==="sakura"?"sakura":"sky"}catch(e){d.dataset.theme="light";d.dataset.palette="sky"}',
        },
        // 字体分片批量切换：会话内首次访问先用系统等宽字体，由 font-ready 插件下载完后一次切回（避免逐片重排）
        {
          innerHTML:
            'try{if(!sessionStorage.getItem("fonts")&&document.fonts&&document.fonts.load)document.documentElement.classList.add("fonts-loading")}catch(e){}',
        },
        // 首屏浮现：直接打开首页、且本次会话第一次时才播放（DESIGN §5），1.2s 后撤掉 .intro
        {
          innerHTML:
            'try{if(location.pathname==="/"&&!sessionStorage.getItem("intro")){var e=document.documentElement;e.classList.add("intro");sessionStorage.setItem("intro","1");setTimeout(function(){e.classList.remove("intro")},1200)}}catch(e){}',
        },
        ...siteConfig.header.scripts.map((s: HeadScript) => {
          const entry: Record<string, string | boolean> = {};
          if (s.src) entry["src"] = s.src;
          if (s.innerHTML) entry["innerHTML"] = s.innerHTML;
          if (s.charset) entry["charset"] = s.charset;
          if (s.id) entry["id"] = s.id;
          if (s.async) entry["async"] = true;
          if (s.defer) entry["defer"] = true;
          return entry;
        }),
      ],
      meta: [
        { name: "author", content: siteConfig.siteMeta.author },
        { name: "description", content: siteConfig.siteMeta.description },
        { name: "keywords", content: siteConfig.siteMeta.keywords.join(",") },
      ],
      link: [
        // Maple Mono CN 分片字体：拉丁子集预载，其余按 unicode-range 按需加载
        ...mapleFontLinks,
        { rel: "icon", href: siteConfig.siteMeta.favicon, type: "image/svg+xml" },
        // canonical 由 @nuxtjs/seo 按页面自动生成；这里写死首页会让所有页面都指向首页
        {
          rel: "alternate",
          type: "application/rss+xml",
          title: siteConfig.siteMeta.title,
          href: `${siteConfig.siteMeta.url}/rss.xml`,
        },
      ],
    },
    pageTransition: { name: "page", mode: "out-in" },
    layoutTransition: { name: "layout", mode: "out-in" },
  },

  // 服务端不生成 sourcemap：Cloudflare 构建机内存有限，rollup 打包 worker 时 sourcemap 占了可观的内存
  sourcemap: { server: false, client: false },

  nitro: {
    prerender: {
      crawlLinks: true,
      // 预渲染成 about.html 而不是 about/index.html：Cloudflare Pages 对后者会把 /about 308 到 /about/，
      // 而 canonical 与 sitemap 都是不带斜杠的 /about，搜索引擎会报「网页会自动重定向」
      autoSubfolderIndex: false,
      // 邮箱跳转不能预渲染：爬到的链接会被存成静态重定向页，里面就有明文邮箱
      ignore: ["/api/b64email"],
      // OG 图由 takumi（wasm）串行渲染；降低并发，避免大量请求同时排队把内存与 15s 超时一起撑爆
      concurrency: 4,
    },
    minify: true,
    externals: {
      inline: ["unhead"],
    },
  },

  site: {
    url: siteConfig.siteMeta.url,
    name: siteConfig.siteMeta.title,
    description: siteConfig.siteMeta.description,
    author: siteConfig.siteMeta.author,
    defaultLocale: siteConfig.siteMeta.lang,
    // 首页标题不再是「RhenCloud - RhenCloud」
    titleSeparator: "·",
  },

  runtimeConfig: {
    smtpHost: process.env.SMTP_HOST ?? "",
    smtpPort: Number(process.env.SMTP_PORT ?? 465),
    smtpUser: process.env.SMTP_USER ?? "",
    smtpPass: process.env.SMTP_PASS ?? "",
    senderEmail: process.env.SENDER_EMAIL ?? "",
    adminEmail: process.env.ADMIN_EMAIL ?? "",
    smtpSecure: process.env.SMTP_SECURE ?? "",
    // 友链申请 discord 模式的服务端代理目标（不落仓库明文）
    discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL ?? "",
  },
});
