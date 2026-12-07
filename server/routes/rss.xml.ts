import { defineEventHandler, setHeader } from "h3";
import { queryCollection } from "@nuxt/content/nitro";
import { siteConfig } from "~/config";
import { minimarkToHtml } from "~~/server/utils/minimark-html";

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** CDATA 里不能出现 "]]>"，拆开即可 */
const cdata = (html: string): string => `<![CDATA[${html.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;

const rfc822 = (value: unknown): string => {
  const d = new Date(value as string);
  return Number.isNaN(d.getTime()) ? "" : d.toUTCString();
};

/**
 * RSS 2.0：已发布文章的全文（content:encoded）+ 摘要（description）。
 * 分类与标签输出为 <category>；构建时预渲染为静态文件。
 */
export default defineEventHandler(async (event) => {
  setHeader(event, "content-type", "application/rss+xml; charset=utf-8");
  const posts = await queryCollection(event, "content")
    .where("published", "=", true)
    .order("date", "DESC")
    .all();

  const site = siteConfig.siteMeta;
  const items = posts
    .map((post) => {
      const url = `${site.url}${post.path}`;
      const pubDate = rfc822(post.date);
      const categories = [...(post.categories ?? []), ...(post.tags ?? [])];
      const html = minimarkToHtml(post.body, url);
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        pubDate ? `      <pubDate>${pubDate}</pubDate>` : "",
        `      <dc:creator>${escapeXml(site.author)}</dc:creator>`,
        ...[...new Set(categories)].map((c) => `      <category>${escapeXml(c)}</category>`),
        post.description ? `      <description>${escapeXml(post.description)}</description>` : "",
        html ? `      <content:encoded>${cdata(html)}</content:encoded>` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const latest = posts.map((p) => rfc822(p.updatedDate ?? p.date)).find(Boolean);

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(site.title)}</title>
    <link>${escapeXml(site.url)}</link>
    <description>${escapeXml(site.description)}</description>
    <language>${site.lang}</language>
    <generator>Cloud-Home (Nuxt)</generator>
    ${latest ? `<lastBuildDate>${latest}</lastBuildDate>` : ""}
    <image>
      <url>${escapeXml(site.url)}${escapeXml(siteConfig.profile.avatar)}</url>
      <title>${escapeXml(site.title)}</title>
      <link>${escapeXml(site.url)}</link>
    </image>
    <atom:link href="${escapeXml(site.url)}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
});
