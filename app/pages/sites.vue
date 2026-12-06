<template>
  <main class="page">
    <SitesSection />
  </main>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import SitesSection from "~/components/SitesSection.vue";

definePageMeta({
  order: 4,
  label: "网站",
});
</script>
