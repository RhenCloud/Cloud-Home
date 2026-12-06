<template>
  <TermListing :key="slug" kind="categories" :slug="slug" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { definePageMeta, useRoute } from "#imports";
import TermListing from "~/components/blog/TermListing.vue";
import { termSlug } from "~/utils/taxonomy";

definePageMeta({ layout: "aside", navKey: "/archive" });

const route = useRoute();
const slug = computed(() => termSlug(String(route.params.category ?? "")));
</script>
