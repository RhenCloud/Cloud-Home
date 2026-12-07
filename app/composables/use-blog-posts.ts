import { computed, type ComputedRef, type Ref } from "vue";
import { queryCollection, useAsyncData } from "#imports";
import { formatDate } from "~/utils/format";

export type PostSummary = {
  path: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  categories: string[];
  image?: string;
  imageSize?: { width: number; height: number };
};

/**
 * 已发布文章（按日期倒序）。归档 / 分类 / 标签页共用同一个 key，
 * 页面间切换时直接复用 payload，不重复查询。
 */
export async function useBlogPosts(): Promise<{
  posts: ComputedRef<PostSummary[]>;
  error: Ref<unknown>;
}> {
  const { data, error } = await useAsyncData("blog-posts", () =>
    queryCollection("content").where("published", "=", true).order("date", "DESC").all()
  );

  const posts = computed<PostSummary[]>(() =>
    (data.value ?? []).map((p) => ({
      path: p.path,
      title: p.title,
      description: p.description,
      date: formatDate(p.date),
      tags: p.tags ?? [],
      categories: p.categories ?? [],
      image: p.image,
      imageSize: p.imageSize,
    }))
  );

  return { posts, error };
}
