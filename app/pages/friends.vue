<template>
  <main class="page">
    <FriendsSection />
  </main>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import FriendsSection from "~/components/FriendsSection.vue";

definePageMeta({
  order: 5,
  label: "友链",
});
</script>
