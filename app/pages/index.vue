<template>
  <main class="page">
    <HeroSection />
    <SocialLinks />
    <AboutSection />
  </main>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import HeroSection from "~/components/HeroSection.vue";
import SocialLinks from "~/components/SocialLinks.vue";
import AboutSection from "~/components/AboutSection.vue";

definePageMeta({
  order: 0,
  label: "首页",
});
</script>
