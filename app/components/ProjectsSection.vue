<template>
  <CardGridSection
    title="项目作品"
    subtitle="一些正在维护或已发布的项目 · Projects"
    :items="projects"
    badge="项目"
    badge-class="bg-sky-400/15 text-sky-300"
    link-text="查看仓库"
    link-class="text-yellow-300 hover:text-yellow-400"
    hover-class="hover:border-yellow-400/50"
  />
</template>

<script setup lang="ts">
import CardGridSection from "~/components/CardGridSection.vue";
import { siteConfig } from "~/config";

const projects = siteConfig.projects;
</script>
