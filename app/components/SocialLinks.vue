<template>
  <section class="panel relative main-section flex flex-col">
    <h2 class="panel-title">
      <span>社交链接</span>
      <span class="panel-subtitle">社交账号</span>
    </h2>
    <div class="relative">
      <div class="relative flex flex-wrap gap-2.5">
        <template v-for="link in links" :key="link.url">
          <NuxtLink
            :to="link.url"
            class="social-link-chip inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
          >
            <span
              v-if="iconFor(link)"
              class="inline-flex items-center justify-center w-5 h-5 shrink-0"
            >
              <Icon
                :name="iconFor(link).name"
                :color="iconFor(link).color"
                width="20"
                height="20"
              />
            </span>
            <span class="whitespace-nowrap">{{ link.name }}</span>
          </NuxtLink>
        </template>
      </div>

      <details v-if="pgpInfo.publicKey" class="mt-5">
        <summary class="w-fit cursor-pointer text-sm text-text-secondary">PGP 公钥</summary>
        <div class="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="m-0 mt-1 break-all text-xs text-text-muted font-mono">
              指纹：{{ formatFingerprint(pgpInfo.fingerprint) || "未提供指纹" }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <a
              v-if="pgpInfo.keyUrl"
              :href="pgpInfo.keyUrl"
              target="_blank"
              rel="noreferrer"
              class="btn-ghost text-xs px-2.5 py-1"
            >
              查看公钥
            </a>
            <button type="button" class="btn-ghost text-xs px-2.5 py-1" @click="copyPgpPublicKey">
              复制公钥
            </button>
          </div>
        </div>

        <p role="status" aria-live="polite" class="m-0 mt-2 text-xs text-text-muted">
          {{ copyFeedback }}
        </p>
      </details>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { siteConfig } from "~/config";
import type { SocialLink } from "~/types/site";

const links = siteConfig.socialLinks;

const copyFeedback = ref("");

const pgpInfo = computed(() => {
  const pgp = siteConfig.profile.pgp;
  return {
    fingerprint: pgp.fingerprint || "",
    publicKey: pgp.publicKey || "",
    keyUrl: pgp.keyUrl || "",
  };
});

const iconMap: Record<string, string> = {
  bilibili: "simple-icons:bilibili",
  github: "simple-icons:github",
  blog: "fa6-solid:book",
  email: "fa6-solid:envelope",
  mail: "fa6-solid:envelope",
  telegram: "simple-icons:telegram",
  twitter: "simple-icons:twitter",
  x: "simple-icons:x",
  linkedin: "simple-icons:linkedin",
  youtube: "simple-icons:youtube",
  facebook: "simple-icons:facebook",
  instagram: "simple-icons:instagram",
  reddit: "simple-icons:reddit",
  discord: "simple-icons:discord",
  weibo: "simple-icons:sinaweibo",
  zhihu: "simple-icons:zhihu",
  wechat: "simple-icons:wechat",
  weixin: "simple-icons:wechat",
  qq: "simple-icons:qq",
  matrix: "simple-icons:matrix",
};

/* 品牌色：彩色图标是去"性冷淡"的关键点缀，文字保持中性 */
const brandColors: Record<string, string> = {
  bilibili: "#00a1d6",
  github: "var(--color-text)",
  blog: "#f59e0b",
  email: "#4f9dff",
  mail: "#4f9dff",
  telegram: "#2aabee",
  twitter: "#1d9bf0",
  x: "var(--color-text)",
  discord: "#5865f2",
  matrix: "#34d399",
  youtube: "#ff0000",
  instagram: "#e1306c",
  reddit: "#ff4500",
  weibo: "#e6162d",
  zhihu: "#0066ff",
  wechat: "#07c160",
  weixin: "#07c160",
  qq: "#12b7f5",
};

const iconFor = (link: SocialLink): { name: string; color?: string } | null => {
  const key = (link.name || "").toLowerCase();
  if (iconMap[key]) return { name: iconMap[key], color: brandColors[key] };
  if (link.icon) return { name: link.icon };
  return null;
};

const formatFingerprint = (fingerprint: string): string => {
  if (!fingerprint) return "";
  return fingerprint.match(/.{1,4}/g)?.join(" ") || fingerprint;
};

let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

onBeforeUnmount(() => clearTimeout(feedbackTimer));

async function copyPgpPublicKey(): Promise<void> {
  clearTimeout(feedbackTimer);
  if (!pgpInfo.value.publicKey) return;
  try {
    if (!navigator.clipboard) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(pgpInfo.value.publicKey);
    copyFeedback.value = "已复制公钥";
    feedbackTimer = setTimeout(() => {
      copyFeedback.value = "";
    }, 3000);
  } catch {
    copyFeedback.value = "复制失败，请通过「查看公钥」手动复制。";
  }
}
</script>

<style scoped>
.social-link-chip {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text);
  cursor: pointer;
  transition:
    color var(--motion-duration) var(--motion-ease),
    border-color var(--motion-duration) var(--motion-ease);
}

.social-link-chip:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
</style>
