<template>
  <div class="stack">
    <header class="page-head">
      <div>
        <h1>网站</h1>
        <p>自己部署、正在运行的站点。</p>
      </div>
    </header>

    <section class="region" aria-labelledby="sites-all">
      <div class="section-title">
        <h2 id="sites-all">全部站点</h2>
        <span class="faint mono-num">{{ sites.length }}</span>
      </div>
      <div class="card-grid">
        <ItemCard
          v-for="site in sites"
          :key="site.url"
          :href="site.url"
          :title="site.name"
          :desc="site.desc"
          :image="site.favicon"
        >
          <template #foot>
            <span class="inline-flex items-center gap-1">
              <Icon name="lucide:globe" />{{ site.link.host }}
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
  title: "网站",
  description: "RhenCloud 部署并运行中的站点。",
});

const sites = siteConfig.sites.map((s) => {
  const link = describeLink(s.url);
  // 取站点自己的 favicon；拿不到时 ItemCard 回退为首字母块
  return { ...s, link, favicon: link.origin ? `${link.origin}/favicon.ico` : "" };
});
</script>
