<template>
  <PageColumns aside-label="侧栏">
    <ProfileHeader />
    <!--
      首屏之外的模块延后水合：先显示服务端渲染好的 HTML，滚到眼前才执行组件脚本。
      手机上它们都在首屏下方，打开页面时少一大块 JS 工作；桌面侧栏一开始就可见，立即水合。
    -->
    <LazyRecentPosts hydrate-on-visible />
    <LazyFeaturedProjects hydrate-on-visible />
    <template #aside>
      <LazyStatusMini hydrate-on-visible class="rise" style="--i: 5" />
      <LazyClockCard hydrate-on-visible class="rise" style="--i: 6" />
      <LazySocialCard hydrate-on-visible class="rise" style="--i: 7" />
    </template>
  </PageColumns>
</template>

<script setup lang="ts">
import { definePageMeta, useHead } from "#imports";
import { siteConfig } from "~/config";

definePageMeta({
  layout: "aside",
});

// 首页不套「%s - 站名」模板，否则站名会重复出现两遍
useHead({
  title: `${siteConfig.siteMeta.title} · ${siteConfig.profile.bio}`,
  titleTemplate: "%s",
});
</script>
