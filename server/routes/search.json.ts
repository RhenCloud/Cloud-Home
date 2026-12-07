import { defineEventHandler, setHeader } from "h3";
import { queryCollection } from "@nuxt/content/nitro";
import type { SearchDoc } from "~/types/api";
import { formatDate } from "~/utils/format";
import { plainText } from "~/utils/post";

// 正文只留前 6000 字：够搜到要点，又不至于让索引太大
const BODY_LIMIT = 6000;

/** 站内搜索索引：构建时预渲染成静态文件，打开搜索框时才下载。只含已发布文章。 */
export default defineEventHandler(async (event): Promise<SearchDoc[]> => {
  setHeader(event, "content-type", "application/json; charset=utf-8");
  const posts = await queryCollection(event, "content")
    .where("published", "=", true)
    .order("date", "DESC")
    .all();

  return posts.map((p) => ({
    path: p.path,
    title: p.title,
    description: p.description ?? "",
    date: formatDate(p.date),
    tags: p.tags ?? [],
    category: p.categories?.[0] ?? null,
    body: plainText(p.body).slice(0, BODY_LIMIT),
  }));
});
