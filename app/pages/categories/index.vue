<template>
  <TermListing kind="categories" :slug="null" />
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import TermListing from "~/components/blog/TermListing.vue";

definePageMeta({ layout: "aside", navKey: "/archive" });
</script>
