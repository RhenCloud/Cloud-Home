<template>
  <section class="card">
    <div class="header">
      <h2 class="m-0 mb-1 font-semibold">开发统计</h2>
      <div class="tabs">
        <button
          class="tab-button"
          :class="{ active: activeTab === 'github' }"
          @click="activeTab = 'github'"
        >
          GitHub
        </button>
        <button
          class="tab-button"
          :class="{ active: activeTab === 'wakatime' }"
          @click="activeTab = 'wakatime'"
        >
          Wakatime
        </button>
      </div>
    </div>

    <StatsGithub v-if="activeTab === 'github'" />
    <StatsWakatime v-if="activeTab === 'wakatime'" />
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import StatsGithub from "~/components/StatsGithub.vue";
import StatsWakatime from "~/components/StatsWakatime.vue";

const activeTab = ref<"github" | "wakatime">("github");
</script>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.tabs {
  display: flex;
  gap: 0.5rem;
}

.tab-button {
  padding: 0.5rem 1rem;
  border: 1px solid rgb(255 255 255 / 0.08);
  background: rgb(255 255 255 / 0.04);
  color: var(--color-text-primary);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;
}

.tab-button:hover {
  background: rgb(255 255 255 / 0.08);
}

.tab-button.active {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}
</style>
