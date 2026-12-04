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

export const siteConfigSchema = z.object({
  profile: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    birthday: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "birthday 须为 YYYY-MM-DD"),
    avatar: urlLike,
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
      url: z.string().url(),
    }),
  }),
  music: z.object({
    mode: z.enum(["floating", "embed"]),
    apiUrls: z.array(z.string().url()).min(1),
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
