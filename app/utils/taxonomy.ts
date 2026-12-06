export type TermKind = "tags" | "categories";

export type TermCount = {
  /** 显示名：取第一次出现时的写法 */
  name: string;
  /** 路由段：统一小写，与文章页链接一致 */
  slug: string;
  count: number;
};

export const TERM_LABEL: Record<TermKind, string> = { tags: "标签", categories: "分类" };

export const termSlug = (name: string): string => name.trim().toLowerCase();

export const termPath = (kind: TermKind, name: string): string =>
  `/${kind}/${encodeURIComponent(termSlug(name))}`;

/** 统计分类或标签的文章数，按数量降序、同数量按名称排序。 */
export function countTerms(
  posts: { tags: string[]; categories: string[] }[],
  kind: TermKind
): TermCount[] {
  const map = new Map<string, TermCount>();
  for (const post of posts) {
    // 同一篇文章里大小写不同的重复项只算一次
    for (const slug of new Set(post[kind].map(termSlug))) {
      const name = post[kind].find((t) => termSlug(t) === slug) ?? slug;
      const hit = map.get(slug);
      if (hit) hit.count++;
      else map.set(slug, { name, slug, count: 1 });
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
