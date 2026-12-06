<template>
  <main class="page">
    <HeroSection />
    <RecentPosts />
    <FeaturedProjects />
    <AboutSection />
    <SocialLinks />
  </main>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import HeroSection from "~/components/HeroSection.vue";
import RecentPosts from "~/components/RecentPosts.vue";
import FeaturedProjects from "~/components/FeaturedProjects.vue";
import AboutSection from "~/components/AboutSection.vue";
import SocialLinks from "~/components/SocialLinks.vue";

definePageMeta({
  order: 0,
  label: "首页",
});
</script>
