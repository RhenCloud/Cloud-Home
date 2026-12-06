export type LinkInfo = {
  /** 去掉 www. 的主机名；非法 URL 时为原字符串 */
  host: string;
  /** 路径第一段（GitHub 仓库的 owner），没有时为 null */
  owner: string | null;
  /** 托管站点图标 */
  hostIcon: string;
  /** 站点根地址，用来拼 favicon；非法 URL 时为 null */
  origin: string | null;
};

/** 从外链拆出展示用的主机、owner 与图标。 */
export function describeLink(raw: string): LinkInfo {
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "");
    const owner = url.pathname.split("/").filter(Boolean)[0] ?? null;
    const hostIcon = host === "github.com" ? "simple-icons:github" : "lucide:globe";
    return { host, owner, hostIcon, origin: url.origin };
  } catch {
    return { host: raw, owner: null, hostIcon: "lucide:globe", origin: null };
  }
}
