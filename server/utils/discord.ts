/**
 * 向 Discord webhook 发送消息的唯一出口。
 * URL 只允许 Discord 官方 webhook 端点（见 isDiscordWebhookUrl），
 * 配置误填不会把请求打到内网或其他主机。
 */

/** 只允许 https://(canary.|ptb.)?discord.com/api/webhooks/... */
export function isDiscordWebhookUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    const hostOk = /^(canary\.|ptb\.)?discord\.com$/.test(u.hostname);
    return u.protocol === "https:" && hostOk && u.pathname.startsWith("/api/webhooks/");
  } catch {
    return false;
  }
}

/**
 * POST 到 webhook。调用前必须先经 isDiscordWebhookUrl 校验；
 * 返回 fetch 的 Response，由调用方处理非 2xx。
 */
export async function postDiscordWebhook(webhookUrl: string, body: unknown): Promise<Response> {
  if (!isDiscordWebhookUrl(webhookUrl)) {
    throw new Error("postDiscordWebhook: URL is not an allowlisted Discord webhook endpoint");
  }
  // pi-lens-ignore: ts-ssrf
  return fetch(webhookUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}
