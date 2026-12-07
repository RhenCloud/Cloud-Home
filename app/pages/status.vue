<template>
  <div class="dash-grid">
    <header class="page-head">
      <div>
        <h1>状态</h1>
        <p>此刻的 RhenCloud。数据每 30 秒刷新一次。</p>
      </div>
      <div class="end faint refreshed">
        <ClientOnly>
          <span v-if="refreshedAt">
            上次刷新 <span class="mono-num">{{ ago }}</span>
          </span>
          <span v-else>正在获取…</span>
        </ClientOnly>
        <button
          type="button"
          class="btn btn--ghost btn--icon"
          aria-label="立即刷新"
          @click="refreshAll"
        >
          <Icon name="lucide:refresh-cw" />
        </button>
      </div>
    </header>

    <component
      :is="COMPONENTS[m.id]"
      v-for="m in modules"
      :key="m.id"
      :style="{ '--span': m.span }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, type Component } from "vue";
import { definePageMeta, refreshNuxtData } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import StatusCoding from "~/components/status/StatusCoding.vue";
import StatusDiscord from "~/components/status/StatusDiscord.vue";
import StatusGithub from "~/components/status/StatusGithub.vue";
import StatusListening from "~/components/status/StatusListening.vue";
import StatusSleepy from "~/components/status/StatusSleepy.vue";
import { useNow } from "~/composables/use-now";
import { useStatusRefreshedAt } from "~/composables/use-status-feed";
import { siteConfig } from "~/config";
import type { StatusModuleId } from "~/types/site";

definePageMeta({ layout: "dashboard" });
usePageSeo({
  title: "状态",
  description: "此刻的 RhenCloud：在线状态、正在听的歌、写代码的时长。",
});

const COMPONENTS: Record<StatusModuleId, Component> = {
  sleepy: StatusSleepy,
  discord: StatusDiscord,
  listening: StatusListening,
  coding: StatusCoding,
  github: StatusGithub,
};

const modules = siteConfig.status.modules.filter((m) => m.enabled);
const refreshedAt = useStatusRefreshedAt();
const now = useNow(1000);

const ago = computed(() => {
  const s = Math.max(0, Math.round((now.value - (refreshedAt.value ?? now.value)) / 1000));
  return s < 60 ? `${s} 秒前` : `${Math.floor(s / 60)} 分钟前`;
});

function refreshAll(): Promise<void> {
  return refreshNuxtData(modules.map((m) => `status-${m.id}`));
}
</script>

<style scoped>
.refreshed {
  font-size: var(--fs-xs);
}
</style>
