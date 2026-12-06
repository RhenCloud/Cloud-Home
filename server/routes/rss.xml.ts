import { defineEventHandler, setHeader } from "h3";
import { queryCollection } from "@nuxt/content/nitro";
import { siteConfig } from "~/config";

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** RSS 2.0：输出所有已发布文章，供阅读器订阅。 */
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
      const date = new Date(post.date ?? "");
      const pubDate = Number.isNaN(date.getTime()) ? "" : date.toUTCString();
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}${post.title ? "" : ""}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        pubDate ? `      <pubDate>${pubDate}</pubDate>` : "",
        post.description ? `      <description>${escapeXml(post.description)}</description>` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.title)}</title>
    <link>${escapeXml(site.url)}</link>
    <description>${escapeXml(site.description)}</description>
    <language>${site.lang}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(site.url)}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
});
