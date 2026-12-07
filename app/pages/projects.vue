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
          </template>
        </ItemCard>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import ItemCard from "~/components/ItemCard.vue";
import { siteConfig } from "~/config";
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
</script>
