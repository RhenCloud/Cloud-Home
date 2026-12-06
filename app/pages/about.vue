<template>
  <main class="page">
    <HeroSection />
    <AboutSection />
    <SkillsSection />
    <Suspense>
      <template #default>
        <StatsSection />
      </template>
      <template #fallback>
        <div class="muted" style="text-align: center; padding: 2rem 0">
          <p>加载统计数据中...</p>
        </div>
      </template>
    </Suspense>
    <ThanksSection />
  </main>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import HeroSection from "~/components/HeroSection.vue";
import AboutSection from "~/components/AboutSection.vue";
import SkillsSection from "~/components/SkillsSection.vue";
import StatsSection from "~/components/StatsSection.vue";
import ThanksSection from "~/components/ThanksSection.vue";

definePageMeta({
  order: 2,
  label: "关于",
});
</script>
