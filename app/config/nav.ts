import type { NavConfig } from "~/types/site";

/**
 * 导航唯一来源（DESIGN §7.1）：rail、手机标签栏、「更多」面板都读这里。
 * 最多两层；未写入的页面不出现在菜单但仍可访问。
 * 相册 / 赞助页随重设计逐步上线，届时再加入「更多」分组。
 */
export const nav = {
  items: [
    { label: "首页", icon: "lucide:house", to: "/" },
    { label: "博客", icon: "lucide:book-open", to: "/archive" },
    { label: "项目", icon: "lucide:box", to: "/projects" },
    { label: "友链", icon: "lucide:link", to: "/friends" },
    { label: "关于", icon: "lucide:user-round", to: "/about" },
    {
      label: "更多",
      icon: "lucide:ellipsis",
      children: [
        { label: "状态", icon: "lucide:activity", to: "/status" },
        { label: "网站", icon: "lucide:globe", to: "/sites" },
        { label: "留言", icon: "lucide:message-circle", to: "/comments" },
        { label: "打赏榜", icon: "lucide:trophy", href: "https://pay.rhen.cloud" },
      ],
    },
  ],
} satisfies NavConfig;
