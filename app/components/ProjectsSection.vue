<template>
  <CardGridSection
    title="项目作品"
    subtitle="一些正在维护或已发布的项目"
    :items="projects"
    badge="项目"
    link-text="查看仓库"
  />
</template>

<script setup lang="ts">
import CardGridSection from "~/components/CardGridSection.vue";
import { siteConfig } from "~/config";

const projects = siteConfig.projects;
</script>
