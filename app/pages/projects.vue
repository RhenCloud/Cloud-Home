<template>
  <div class="stack">
    <ProjectsSection />
  </div>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import ProjectsSection from "~/components/ProjectsSection.vue";

definePageMeta({ layout: "wide" });
</script>
