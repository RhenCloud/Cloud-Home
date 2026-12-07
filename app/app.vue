<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { defineOgImage } from "#imports";
import { OG_AVATAR } from "~/composables/use-page-seo";
import { siteConfig } from "~/config";

// 兜底分享图（首页、错误页等没调用 usePageSeo 的页面）；各页面用 usePageSeo 覆盖成自己的标题
defineOgImage("Cloud", {
  title: siteConfig.siteMeta.title,
  description: siteConfig.siteMeta.description,
  siteName: siteConfig.siteMeta.title,
  avatar: OG_AVATAR,
});
</script>
