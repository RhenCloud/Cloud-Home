import { toValue, type MaybeRefOrGetter } from "vue";
import { defineOgImage, useHead } from "#imports";
import { siteConfig } from "~/config";

export type PageSeo = {
  title: MaybeRefOrGetter<string>;
  description: MaybeRefOrGetter<string>;
  /** OG 图左上角小标签 */
  eyebrow?: MaybeRefOrGetter<string>;
  /** OG 图右下角站名下方的一行（日期、篇数等） */
  meta?: MaybeRefOrGetter<string>;
};

/** OG 图里的头像：渲染器不解码 webp，用预先转好的 PNG（public/og-avatar.png） */
export const OG_AVATAR = "/og-avatar.png";

/**
 * 页面标题 + description + 分享图（DESIGN 之外的 SEO 约定）：
 * 标题套「%s - 站名」模板；OG 图用 app/components/OgImage/Cloud.takumi.vue，显示页面自己的标题。
 * canonical / og:url / og:title 由 @nuxtjs/seo 按路径与标题自动生成。
 */
export function usePageSeo(seo: PageSeo): void {
  useHead({
    title: () => toValue(seo.title),
    meta: [{ name: "description", content: () => toValue(seo.description) }],
  });
  defineOgImage("Cloud", {
    title: () => toValue(seo.title),
    description: () => toValue(seo.description),
    eyebrow: () => (seo.eyebrow ? toValue(seo.eyebrow) : ""),
    meta: () => (seo.meta ? toValue(seo.meta) : ""),
    siteName: siteConfig.siteMeta.title,
    avatar: OG_AVATAR,
  });
}
