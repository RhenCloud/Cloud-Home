import { defineEventHandler, createError, readBody, getRequestIP } from "h3";
import { useRuntimeConfig } from "#imports";
import { isDiscordWebhookUrl, postDiscordWebhook } from "~~/server/utils/discord";

/**
 * 友链申请 → Discord webhook 代理（friendApply.mode = "discord" 时使用）。
 * webhook URL 只在服务端 runtimeConfig 读取，不下发到浏览器，避免被第三方滥用。
 * 校验、蜜罐与限流策略与 send-mail 一致。
 */

type DiscordHookPayload = {
  name?: string;
  url?: string;
  desc?: string;
  email?: string;
  avatar?: string;
  message?: string;
  /** 蜜罐字段：对真人隐藏，机器人填充即视为垃圾提交 */
  website?: string;
};

const ensureValue = (value?: string, fallback = "未填写") =>
  value?.trim() ? value.trim() : fallback;

const isHttpUrl = (raw?: string): raw is string => {
  if (!raw) return false;
  try {
    const { protocol } = new URL(raw);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
};

/** 与 send-mail 相同的简易内存限流：单实例语义，重启后计数清零 */
const RATE_WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_GLOBAL = 20;
const hitsByIp = new Map<string, number[]>();
const globalHits: number[] = [];

const isRateLimited = (ip: string): boolean => {
  const now = Date.now();
  for (const [key, times] of hitsByIp) {
    const kept = times.filter((t) => now - t < RATE_WINDOW_MS);
    if (kept.length === 0) hitsByIp.delete(key);
    else hitsByIp.set(key, kept);
  }
  while (globalHits.length > 0 && now - (globalHits[0] as number) >= RATE_WINDOW_MS) {
    globalHits.shift();
  }
  if (globalHits.length >= MAX_GLOBAL) return true;
  const ipHits = hitsByIp.get(ip) ?? [];
  if (ipHits.length >= MAX_PER_IP) return true;
  ipHits.push(now);
  hitsByIp.set(ip, ipHits);
  globalHits.push(now);
  return false;
};

export default defineEventHandler(async (event) => {
  if (event.node.req.method !== "POST") {
    throw createError({ statusCode: 405, statusMessage: "Method Not Allowed" });
  }

  const payload = (await readBody<DiscordHookPayload>(event)) || {};
  const { name, url, desc, email, avatar, message, website } = payload;

  // 蜜罐命中：返回与成功一致的响应体，不给机器人可辨识的信号；
  // 命中原因记进服务端日志，真人被浏览器/密码管理器自动填充误伤时可据此排查
  if (ensureValue(website, "") !== "未填写") {
    console.error(
      "discord-hook honeypot hit:",
      JSON.stringify({ ip: getRequestIP(event, { xForwardedFor: true }), name, url })
    );
    return { message: "Application sent" };
  }

  if (!name?.trim() || !url?.trim() || !email?.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing required fields: name, url, and email",
    });
  }

  if (!isHttpUrl(url)) {
    throw createError({ statusCode: 400, statusMessage: "Invalid site URL" });
  }

  if (isRateLimited(getRequestIP(event, { xForwardedFor: true }) ?? "unknown")) {
    throw createError({
      statusCode: 429,
      statusMessage: "Too many requests, please try again later",
    });
  }

  // 必须传 event：useRuntimeConfig() 无参版本返回模块初始化时的冻结快照，
  // 而 CF Workers 的环境变量绑定（process.env）只在请求时才可用；
  // 传 event 后 nitro 会按请求重新应用 NUXT_* 覆盖，CF 后台改 NUXT_DISCORD_WEBHOOK_URL 无需重新部署。
  // 构建时烘焙值来自 DISCORD_WEBHOOK_URL（nuxt.config.ts），运行时可用 NUXT_DISCORD_WEBHOOK_URL 覆盖。
  const webhookUrl = String(useRuntimeConfig(event).discordWebhookUrl ?? "").trim();
  if (!isDiscordWebhookUrl(webhookUrl)) {
    // 不输出 URL 本体，只输出可辨识的元信息，避免把 webhook 密钥写进日志
    console.error(
      "discord-hook misconfigured: present=%s length=%d",
      webhookUrl.length > 0,
      webhookUrl.length
    );
    throw createError({ statusCode: 500, statusMessage: "Discord webhook is not configured" });
  }

  // 与邮件版保持一致的配置片段，站长直接复制进 content.ts
  const friendEntry = `{
    name: ${JSON.stringify(ensureValue(name))},
    url: ${JSON.stringify(ensureValue(url))},
    desc: ${JSON.stringify(ensureValue(desc))},
    avatar: ${JSON.stringify(ensureValue(avatar))},
},`;

  const body = {
    // 用户名固定，避免申请者通过表单注入覆盖 webhook 自身的显示名/头像之外的字段
    username: "友链申请",
    embeds: [
      {
        title: `新的友链申请 · ${ensureValue(name).slice(0, 80)}`,
        color: 0x5b8dd9,
        fields: [
          { name: "名称", value: ensureValue(name).slice(0, 256), inline: true },
          { name: "邮箱", value: ensureValue(email).slice(0, 256), inline: true },
          { name: "站点", value: url, inline: false },
          { name: "描述", value: ensureValue(desc).slice(0, 256), inline: true },
          { name: "头像", value: ensureValue(avatar).slice(0, 256), inline: true },
          { name: "想说的话", value: ensureValue(message).slice(0, 256), inline: false },
          { name: "配置片段", value: `\`\`\`ts\n${friendEntry}\n\`\`\``, inline: false },
        ],
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    // URL 已经过 server/utils/discord.ts 的域名白名单校验，改用统一出口
    const resp = await postDiscordWebhook(webhookUrl, body);
    if (!resp.ok) {
      console.error("discord-hook webhook failure:", resp.status, await resp.text());
      throw createError({ statusCode: 500, statusMessage: "Failed to send application" });
    }
    // Discord 正常返回 204；其他 2xx 状态记进日志便于排查（如 webhook 被转为 follow 等边缘行为）
    if (resp.status !== 204) {
      console.error("discord-hook unexpected webhook status:", resp.status);
    }
    return { message: "Application sent" };
  } catch (error) {
    if (error && typeof error === "object" && "statusCode" in error) throw error;
    console.error("discord-hook fetch failure:", error);
    throw createError({ statusCode: 500, statusMessage: "Failed to send application" });
  }
});
