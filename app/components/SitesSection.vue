<template>
  <CardGridSection
    title="我的网站"
    subtitle="正在运行的站点 · Websites"
    :items="sites"
    badge="在线"
    badge-class="bg-sky-400/15 text-green-300"
    link-text="查看"
    link-class="text-blue-300 hover:text-blue-400"
    hover-class="hover:border-blue-400/50"
  />
</template>

<script setup lang="ts">
import CardGridSection from "~/components/CardGridSection.vue";
import { siteConfig } from "~/config";

const sites = siteConfig.sites;
</script>
