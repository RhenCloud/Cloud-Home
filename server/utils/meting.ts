import { siteConfig } from "~/config";

/** Meting API 基础地址与主机白名单，均来自服务端配置（不接受客户端输入）。 */
export function metingBases(): { bases: string[]; hosts: string[] } {
  const bases: string[] = [];
  const hosts: string[] = [];
  for (const raw of siteConfig.music.apiUrls) {
    try {
      const url = new URL(raw);
      if (url.protocol !== "https:") continue;
      bases.push(raw.replace(/\/$/, ""));
      hosts.push(url.hostname);
    } catch {
      console.warn("Meting apiUrl invalid, skipped");
    }
  }
  return { bases, hosts };
}
