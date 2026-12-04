<template>
  <main class="page">
    <ProjectsSection />
  </main>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import ProjectsSection from "~/components/ProjectsSection.vue";

definePageMeta({
  order: 3,
  label: "项目",
});
</script>
