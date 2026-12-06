<template>
  <div class="stack">
    <FriendsSection />
  </div>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import FriendsSection from "~/components/FriendsSection.vue";

definePageMeta({ layout: "wide" });
</script>
