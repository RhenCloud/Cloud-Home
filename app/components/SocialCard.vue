<template>
  <section class="card" aria-labelledby="social-card-title">
    <h2 id="social-card-title" class="card-head"><Icon name="lucide:link" />在别处</h2>
    <nav class="socials" aria-label="社交链接">
      <a
        v-for="link in links"
        :key="link.url"
        v-tip="link.label"
        :href="link.url"
        :aria-label="link.label"
        :target="link.external ? '_blank' : undefined"
        :rel="link.external ? 'me noopener' : isMail(link.url) ? 'nofollow' : undefined"
      >
        <Icon :name="link.icon" />
      </a>
    </nav>
  </section>
</template>

<script setup lang="ts">
import { siteConfig } from "~/config";
import type { SocialLink } from "~/types/site";
import { safeHref } from "~/utils/email";

type SocialEntry = { label: string; url: string; icon: string; external: boolean };

const ICONS: Record<string, string> = {
  bilibili: "simple-icons:bilibili",
  github: "simple-icons:github",
  blog: "lucide:book-open",
  email: "lucide:mail",
  mail: "lucide:mail",
  telegram: "simple-icons:telegram",
  twitter: "simple-icons:x",
  x: "simple-icons:x",
  discord: "simple-icons:discord",
  matrix: "simple-icons:matrix",
  youtube: "simple-icons:youtube",
  weibo: "simple-icons:sinaweibo",
  zhihu: "simple-icons:zhihu",
};

const socialLinks: SocialLink[] = siteConfig.socialLinks;
const isMail = (url: string): boolean => url.startsWith("/api/b64email/");

// mailto: 链接换成 /api/b64email 跳转，页面里不出现明文邮箱（utils/email.ts）
const fromConfig: SocialEntry[] = socialLinks.map((link) => ({
  label: link.name,
  url: safeHref(link.url),
  icon: link.icon ?? ICONS[link.name.toLowerCase()] ?? "lucide:link",
  external: /^https?:/.test(link.url),
}));

const extras: SocialEntry[] = [
  {
    label: "PGP 公钥",
    url: siteConfig.profile.pgp.keyUrl,
    icon: "lucide:key-round",
    external: false,
  },
  { label: "RSS", url: "/rss.xml", icon: "lucide:rss", external: false },
];

const links = [...fromConfig, ...extras.filter((e) => e.url)];
</script>

<style scoped>
.socials {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--sp-1);
}

.socials a {
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--text-2);
  font-size: 19px;
  transition:
    background-color var(--dur) var(--ease),
    color var(--dur) var(--ease);
}

.socials a:hover {
  background: var(--surface-2);
  color: var(--primary);
}

.socials a:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
</style>
