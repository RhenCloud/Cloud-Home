<template>
  <section
    v-if="projects.length"
    class="region rise"
    style="--i: 4"
    aria-labelledby="featured-projects-title"
  >
    <div class="section-title">
      <h2 id="featured-projects-title">精选项目</h2>
      <NuxtLink class="more" to="/projects">全部项目<Icon name="lucide:arrow-right" /></NuxtLink>
    </div>
    <div class="card-grid card-grid--2">
      <ItemCard
        v-for="project in projects"
        :key="project.url"
        :href="project.url"
        :title="project.name"
        :desc="project.desc"
        :owner="project.link.owner"
      >
        <template #foot>
          <span class="inline-flex items-center gap-1">
            <Icon :name="project.link.hostIcon" />{{ project.link.host }}
          </span>
        </template>
      </ItemCard>
    </div>
  </section>
</template>

<script setup lang="ts">
import ItemCard from "~/components/ItemCard.vue";
import { siteConfig } from "~/config";
import { describeLink } from "~/utils/link";

// 首页展示配置中的前四个项目，顺序由内容配置维护。
const projects = siteConfig.projects.slice(0, 4).map((p) => ({ ...p, link: describeLink(p.url) }));
</script>
