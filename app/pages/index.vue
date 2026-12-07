<template>
  <PageColumns aside-label="侧栏">
    <ProfileHeader />
    <RecentPosts />
    <FeaturedProjects />
    <template #aside>
      <StatusMini class="rise" style="--i: 4" />
      <ClockCard class="rise" style="--i: 5" />
      <SocialCard class="rise" style="--i: 6" />
    </template>
  </PageColumns>
</template>

<script setup lang="ts">
import { definePageMeta, useHead } from "#imports";
import StatusMini from "~/components/status/StatusMini.vue";
import { siteConfig } from "~/config";

definePageMeta({
  layout: "aside",
});

// 首页不套「%s · 站名」模板，否则会变成「RhenCloud · RhenCloud」
useHead({
  title: `${siteConfig.siteMeta.title} · ${siteConfig.profile.bio}`,
  titleTemplate: "%s",
});
</script>
