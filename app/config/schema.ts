/**
 * siteConfig 构建期校验：配置错误在 import 时即抛出，而非运行时才暴露。
 * schema 只校验结构完整性与关键不变量，不重复 types/site.ts 的全部细节。
 */
import { z } from "zod";

const urlLike = z.string().min(1);

const headScriptSchema = z
  .object({
    src: z.string().optional(),
    innerHTML: z.string().optional(),
    charset: z.string().optional(),
    async: z.boolean().optional(),
    defer: z.boolean().optional(),
    id: z.string().optional(),
  })
  .refine((s) => Boolean(s.src) !== Boolean(s.innerHTML), {
    message: "HeadScript 必须且只能提供 src 或 innerHTML 之一",
  });

const navLinkSchema = z
  .object({
    label: z.string().min(1),
    icon: z.string().min(1),
    to: z.string().startsWith("/", "nav.to 必须以 / 开头").optional(),
    href: z.string().startsWith("https://", "nav.href 必须是 https://").optional(),
  })
  .refine((l) => Boolean(l.to) !== Boolean(l.href), {
    message: "NavLink 必须且只能提供 to 或 href 之一",
  });

const navGroupSchema = z.object({
  label: z.string().min(1),
  icon: z.string().min(1),
  children: z.array(navLinkSchema).min(1, "导航分组不能为空"),
});

export const siteConfigSchema = z.object({
  nav: z.object({
    items: z.array(z.union([navGroupSchema, navLinkSchema])).min(1),
  }),
  profile: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    birthday: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "birthday 须为 YYYY-MM-DD"),
    avatar: urlLike,
    banner: urlLike,
    chips: z.array(z.object({ label: z.string().min(1), icon: z.string().min(1) })),
  }),
  siteMeta: z.object({
    title: z.string().min(1),
    url: z.string().url(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "startDate 须为 YYYY-MM-DD"),
  }),
  socialLinks: z.array(z.object({ name: z.string().min(1), url: urlLike })).min(1),
  header: z.object({ scripts: z.array(headScriptSchema) }),
  footer: z.object({
    copyright: z.object({
      year: z.number().int().min(2000).max(2100),
      owner: z.string().min(1),
      // 站内路径（如 "/"）或绝对地址均可；站内链接用相对路径可避免 link checker 的 absolute-site-urls 警告
      url: z.union([z.string().startsWith("/"), z.string().url()]),
    }),
  }),
  music: z.object({
    playlistId: z.string().regex(/^\d+$/, "music.playlistId 须为纯数字"),
    apiUrls: z.array(z.string().url()).min(1),
  }),
  friendApply: z.object({
    mode: z.enum(["form", "discord", "email"]),
  }),
});

/** 校验失败直接抛错，构建/启动即失败。 */
export function assertSiteConfig(config: unknown): void {
  const result = siteConfigSchema.safeParse(config);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`siteConfig 校验失败：\n${issues}`);
  }
}
