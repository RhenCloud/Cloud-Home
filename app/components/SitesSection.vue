<template>
  <CardGridSection
    title="我的网站"
    subtitle="正在运行的站点"
    :items="sites"
    badge="在线"
    link-text="查看"
  />
</template>

<script setup lang="ts">
import CardGridSection from "~/components/CardGridSection.vue";
import { siteConfig } from "~/config";

const sites = siteConfig.sites;
</script>
