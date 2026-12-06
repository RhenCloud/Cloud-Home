import { computed, type ComputedRef } from "vue";
import { useRoute } from "#imports";
import { nav } from "~/config";
import type { NavGroup, NavItem, NavLink } from "~/types/site";

export const isNavGroup = (item: NavItem): item is NavGroup => "children" in item;

/** 不属于任何菜单项、但应高亮某项的路由前缀（DESIGN §7.1：/posts/* 归入博客）。 */
const PREFIX_ALIASES: Record<string, string> = {
  "/posts": "/archive",
  "/tags": "/archive",
  "/categories": "/archive",
};

const resolvePath = (path: string, navKey: unknown): string => {
  if (typeof navKey === "string") return navKey;
  const alias = Object.entries(PREFIX_ALIASES).find(([prefix]) => path.startsWith(prefix));
  return alias ? alias[1] : path;
};

const matches = (link: NavLink, path: string): boolean => {
  if (!link.to) return false;
  if (link.to === "/") return path === "/";
  return path === link.to || path.startsWith(`${link.to}/`);
};

export type UseNav = {
  items: NavItem[];
  /** 底部标签栏：前 4 个一级链接 + 「更多」 */
  tabItems: NavLink[];
  /** 「更多」面板：剩余一级链接 */
  overflowLinks: NavLink[];
  groups: NavGroup[];
  isActive: (item: NavItem) => boolean;
  currentPath: ComputedRef<string>;
};

export function useNav(): UseNav {
  const route = useRoute();
  const currentPath = computed(() => resolvePath(route.path, route.meta.navKey));

  // nav 用 satisfies 声明，类型是字面量窄类型；先拓宽再收窄
  const items: NavItem[] = nav.items;
  const links = items.filter((i): i is NavLink => !isNavGroup(i));
  const groups = items.filter(isNavGroup);

  const isActive = (item: NavItem): boolean =>
    isNavGroup(item)
      ? item.children.some((c) => matches(c, currentPath.value))
      : matches(item, currentPath.value);

  return {
    items,
    tabItems: links.slice(0, 4),
    overflowLinks: links.slice(4),
    groups,
    isActive,
    currentPath,
  };
}
