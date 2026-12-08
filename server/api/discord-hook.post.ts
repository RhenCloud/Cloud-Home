import { defineEventHandler, createError, readBody, getRequestIP } from "h3";
import { useRuntimeConfig } from "#imports";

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

const isHttpsUrl = (raw?: string): boolean => {
  if (!raw) return false;
  try {
    return new URL(raw).protocol === "https:";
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

  // 蜜罐命中：返回与成功一致的响应体，不给机器人可辨识的信号
  if (ensureValue(website, "") !== "未填写") {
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

  // runtimeConfig 的 nitro 类型生成偶尔会缺新键，运行时注入以 nuxt.config 为准
  const webhookUrl = String(useRuntimeConfig().discordWebhookUrl ?? "");
  if (!isHttpsUrl(webhookUrl)) {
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
    const resp = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!resp.ok) {
      console.error("discord-hook webhook failure:", resp.status, await resp.text());
      throw createError({ statusCode: 500, statusMessage: "Failed to send application" });
    }
    return { message: "Application sent" };
  } catch (error) {
    if (error && typeof error === "object" && "statusCode" in error) throw error;
    console.error("discord-hook fetch failure:", error);
    throw createError({ statusCode: 500, statusMessage: "Failed to send application" });
  }
});
