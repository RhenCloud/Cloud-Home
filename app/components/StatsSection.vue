<template>
  <section class="panel flex flex-col">
    <div class="panel-title">
      <span>开发统计</span>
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
/* tab 并入标题行：text 型切换，active 用 primary */
.tabs {
  display: flex;
  gap: 0.25rem;
}

.tab-button {
  padding: 0.25rem 0.625rem;
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  font-family: var(--font-sans);
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition: color var(--motion-duration) var(--motion-ease);
}

.tab-button:hover {
  color: var(--color-text);
}

.tab-button.active {
  color: var(--color-primary);
  font-weight: 600;
}
</style>
