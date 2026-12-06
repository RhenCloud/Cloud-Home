<template>
  <section v-if="projects.length" class="region" aria-labelledby="featured-projects-title">
    <div class="section-title">
      <h2 id="featured-projects-title">精选项目</h2>
      <NuxtLink class="more" to="/projects">全部项目<Icon name="lucide:arrow-right" /></NuxtLink>
    </div>
    <div class="card-grid card-grid--2">
      <a
        v-for="project in projects"
        :key="project.url"
        class="card item-card"
        :href="project.url"
        target="_blank"
        rel="noopener"
      >
        <div>
          <h3 class="card-title">
            <span v-if="project.owner" class="owner">{{ project.owner }} /</span>
            {{ project.name }}
          </h3>
          <p class="item-desc">{{ project.desc }}</p>
        </div>
        <div class="item-foot">
          <span class="inline-flex items-center gap-1">
            <Icon :name="project.hostIcon" />{{ project.host }}
          </span>
        </div>
      </a>
    </div>
  </section>
</template>

<script setup lang="ts">
import { siteConfig } from "~/config";

type FeaturedProject = {
  name: string;
  url: string;
  desc: string;
  owner: string | null;
  host: string;
  hostIcon: string;
};

/** 从仓库地址拆出 owner 与托管站点，非法 URL 时只保留原始名称。 */
function describe(entry: { name: string; url: string; desc: string }): FeaturedProject {
  try {
    const url = new URL(entry.url);
    const owner = url.pathname.split("/").filter(Boolean)[0] ?? null;
    const host = url.hostname.replace(/^www\./, "");
    const hostIcon = host === "github.com" ? "simple-icons:github" : "lucide:globe";
    return { ...entry, owner, host, hostIcon };
  } catch {
    return { ...entry, owner: null, host: entry.url, hostIcon: "lucide:globe" };
  }
}

// 首页展示配置中的前四个项目，顺序由内容配置维护。
const projects = siteConfig.projects.slice(0, 4).map(describe);
</script>
