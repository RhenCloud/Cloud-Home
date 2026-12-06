<template>
  <PageColumns aside-label="侧栏">
    <ProfileHeader />
    <RecentPosts />
    <FeaturedProjects />
    <template #aside>
      <ClockCard class="rise" style="--i: 4" />
      <SocialCard class="rise" style="--i: 5" />
    </template>
  </PageColumns>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";

definePageMeta({
  layout: "aside",
});
</script>
