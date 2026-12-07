<template>
  <div class="stack">
    <header class="page-head">
      <div>
        <h1>项目</h1>
        <p>写过、还在维护的东西。点开就是仓库。</p>
      </div>
      <div class="end">
        <a class="btn btn--secondary" :href="profileUrl" target="_blank" rel="noopener">
          <Icon name="simple-icons:github" />GitHub 主页
        </a>
      </div>
    </header>

    <section class="region" aria-labelledby="projects-all">
      <div class="section-title">
        <h2 id="projects-all">全部项目</h2>
        <span class="faint mono-num">{{ projects.length }}</span>
      </div>
      <div class="card-grid">
        <ItemCard
          v-for="project in projects"
          :key="project.url"
          :href="project.url"
          :title="project.name"
          :desc="project.desc"
          :owner="project.link.owner === owner ? null : project.link.owner"
        >
          <template #foot>
            <span class="inline-flex items-center gap-1">
              <Icon :name="project.link.hostIcon" />{{ project.link.host }}
            </span>
            <template v-if="repo(project.url)">
              <span v-if="repo(project.url)?.language">{{ repo(project.url)?.language }}</span>
              <span class="stars mono-num" :aria-label="`${repo(project.url)?.stars} 个 star`">
                <Icon name="lucide:star" aria-hidden="true" />{{ repo(project.url)?.stars }}
              </span>
            </template>
          </template>
        </ItemCard>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { definePageMeta, useFetch } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import ItemCard from "~/components/ItemCard.vue";
import { siteConfig } from "~/config";
import type { RepoStats } from "~/types/api";
import { describeLink } from "~/utils/link";

definePageMeta({ layout: "wide" });
usePageSeo({
  title: "项目",
  description: "RhenCloud 写过和正在维护的项目。",
});

const projects = siteConfig.projects.map((p) => ({ ...p, link: describeLink(p.url) }));
// 以第一个 GitHub 项目的 owner 作为主页；同一 owner 的卡片不再重复显示前缀
const owner = projects.find((p) => p.link.host === "github.com")?.link.owner;
const profileUrl = owner ? `https://github.com/${owner}` : "https://github.com";

// ★ 与主语言：客户端取（预渲染页不必等 GitHub），取不到就不显示
const { data: stats } = useFetch<RepoStats>("/api/projects", {
  key: "project-stats",
  server: false,
  lazy: true,
  default: () => ({}),
});
const repo = (url: string): RepoStats[string] | undefined => stats.value[url];
</script>

<style scoped>
.stars {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: auto;
}
</style>
