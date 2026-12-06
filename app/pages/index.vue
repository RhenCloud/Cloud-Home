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
import { definePageMeta } from "#imports";
import StatusMini from "~/components/status/StatusMini.vue";

definePageMeta({
  layout: "aside",
});
</script>
