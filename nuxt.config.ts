import { defineNuxtConfig } from "nuxt/config";
import { siteConfig } from "./app/config";
import type { HeadScript } from "./app/types/site";
import tailwindcss from "@tailwindcss/vite";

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

  icon: {
    provider: "iconify",
    collections: ["lucide", "simple-icons"],
    // css mask 模式下 :color 无法作用于图标本体（mask 只认背景色），
    // 品牌彩色图标需要内联 svg 渲染
    mode: "svg",
  },

  fonts: {
    families: [
      // OG 图需要可下载的 CJK 字体：系统字体名（PingFang/YaHei）在 Linux 构建环境不存在，
      // 不配置会导致 OG 图中文渲染为豆腐块。Noto Sans SC 同时补进 CSS 字体链改善跨平台一致性。
      // OG 图需要可下载的 CJK 字体：系统字体名在 Linux 构建环境不存在，
      // 不配置会导致 OG 图中文渲染为豆腐块。
      { name: "Noto Sans SC", provider: "google", weights: [400, 500, 600, 700], global: true },
      // 二次元正文字体：霞鹜文楷自托管（Google Fonts 无此家族名，无法在线拉取）
      {
        name: "LXGW WenKai",
        provider: "none",
        src: "/fonts/LXGWWenKai-Regular.woff2",
        weight: 400,
        global: true,
      },
      {
        name: "LXGW WenKai",
        provider: "none",
        src: "/fonts/LXGWWenKai-Medium.woff2",
        weight: 500,
        global: true,
      },
      { name: "JetBrains Mono", provider: "google", weights: [400, 500], global: true },
    ],
  },

  ogImage: {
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
  },

  robots: { groups: [{ userAgent: ["GPTBot", "ChatGPT-User"], disallow: ["/"] }] },

  sitemap: {
    zeroRuntime: true,
  },

  app: {
    head: {
      charset: "utf-8",
      viewport: "width=device-width,initial-scale=1,maximum-scale=5",
      title: siteConfig.siteMeta.title,
      titleTemplate: `%s - ${siteConfig.siteMeta.title}`,
      script: [
        // 主题防闪烁：首帧渲染前同步 data-theme（必须最先执行）
        {
          innerHTML:
            'try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}',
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
        { name: "language", content: "zh-CN" },
        { name: "description", content: siteConfig.siteMeta.description },
      ],
      link: [
        { rel: "icon", href: siteConfig.siteMeta.favicon, type: "image/svg+xml" },
        { rel: "canonical", href: siteConfig.siteMeta.url },
        { rel: "alternate", hreflang: siteConfig.siteMeta.lang, href: siteConfig.siteMeta.url },
        {
          rel: "alternate",
          type: "application/rss+xml",
          title: siteConfig.siteMeta.title,
          href: `${siteConfig.siteMeta.url}/rss.xml`,
        },
        { rel: "dns-prefetch", href: siteConfig.siteMeta.url },
        { rel: "preconnect", href: siteConfig.siteMeta.url },
        { rel: "icon", href: siteConfig.siteMeta.favicon },
      ],
    },
    pageTransition: { name: "page", mode: "out-in" },
    layoutTransition: { name: "layout", mode: "out-in" },
  },

  nitro: {
    prerender: {
      crawlLinks: true,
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
  },

  runtimeConfig: {
    smtpHost: process.env.SMTP_HOST ?? "",
    smtpPort: Number(process.env.SMTP_PORT ?? 465),
    smtpUser: process.env.SMTP_USER ?? "",
    smtpPass: process.env.SMTP_PASS ?? "",
    senderEmail: process.env.SENDER_EMAIL ?? "",
    adminEmail: process.env.ADMIN_EMAIL ?? "",
    smtpSecure: process.env.SMTP_SECURE ?? "",
    githubToken: process.env.NUXT_GITHUB_TOKEN ?? "",
    umamiApiKey: process.env.NUXT_UMAMI_API_KEY ?? "",
    wakapiApiKey: process.env.NUXT_WAKAPI_API_KEY ?? "",
    wakapiApiUrl: process.env.NUXT_WAKAPI_API_URL ?? "https://wakapi.rhen.cloud/api/v1",
  },
});
