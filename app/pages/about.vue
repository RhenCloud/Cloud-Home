<template>
  <main class="page">
    <HeroSection />
    <SkillsSection />
    <Suspense>
      <template #default>
        <StatsSection />
      </template>
      <template #fallback>
        <div class="card" style="text-align: center; padding: 40px">
          <p>加载统计数据中...</p>
        </div>
      </template>
    </Suspense>
  </main>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import HeroSection from "~/components/HeroSection.vue";
import SkillsSection from "~/components/SkillsSection.vue";
import StatsSection from "~/components/StatsSection.vue";

definePageMeta({
  order: 1,
  label: "关于",
});
</script>
