import type { StatusConfig } from "~/types/site";

/** Discord 用户 ID（需先加入 Lanyard 服务器）；留空时 Discord 模块隐藏，在线模块占满整行。 */
const discordUserId = "1350456145990647808";

export const status = {
  sleepy: { url: "https://sleepy.rhen.cloud" },
  discord: { userId: discordUserId },
  listenbrainz: { user: "RhenCloud" },
  hackatime: { user: "RhenCloud" },
  modules: [
    { id: "sleepy", span: discordUserId ? 6 : 12, enabled: true },
    { id: "discord", span: 6, enabled: Boolean(discordUserId) },
    { id: "listening", span: 7, enabled: true },
    { id: "coding", span: 5, enabled: true },
    // GitHub 贡献热力图，用户名取 siteConfig.github.username
    { id: "github", span: 12, enabled: true },
  ],
} satisfies StatusConfig;
