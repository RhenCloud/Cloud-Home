<template>
  <div class="stack">
    <SitesSection />
  </div>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import SitesSection from "~/components/SitesSection.vue";

definePageMeta({ layout: "wide" });
</script>
