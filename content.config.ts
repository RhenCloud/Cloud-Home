import { defineCollection, defineContentConfig } from "@nuxt/content";
import {
  defineRobotsSchema,
  defineSitemapSchema,
  defineOgImageSchema,
  defineSchemaOrgSchema,
} from "@nuxtjs/seo/content";
import { z } from "zod";

export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: "page",
      source: "posts/**/*.md",
      schema: z.object({
        published: z.boolean(),
        title: z.string(),
        description: z.string(),
        date: z.date(),
        updatedDate: z.date().optional(),
        categories: z.array(z.string()),
        tags: z.array(z.string()),
        image: z.string().optional(),
        // 构建时由 modules/content-image-size.ts 写入，不需要手填
        imageSize: z.object({ width: z.number(), height: z.number() }).optional(),
        alt: z.string().optional(),
        robots: defineRobotsSchema(),
        // 未发布的文章不会被预渲染（线上 404），不能进 sitemap；lastmod 取更新日期或发布日期
        sitemap: defineSitemapSchema({
          name: "content",
          filter: (entry) => entry.published === true,
          onUrl: (url, entry) => {
            // entry 的自定义字段在这里是 unknown，收窄成日期再用
            const updated = entry.updatedDate ?? entry.date;
            if (updated instanceof Date || typeof updated === "string") url.lastmod = updated;
          },
        }),
        ogImage: defineOgImageSchema(),
        schemaOrg: defineSchemaOrgSchema(),
      }),
    }),
    // 关于页正文：content/about.md，像写文章一样维护
    about: defineCollection({
      type: "page",
      source: "about.md",
      schema: z.object({}),
    }),
  },
});
