<script setup lang="ts">
import { computed } from "vue";
import { useStatusFeed } from "~/composables/use-status-feed";
import { siteConfig } from "~/config";
import type { DiscordStatus, SleepyStatus } from "~/types/api";
import { PRESENCE, dotClass } from "~/utils/status";

// 首页侧栏精简版（DESIGN §8.10）：sleepy + Discord 两行；sleepy 拿不到时整卡隐藏
const sleepy = useStatusFeed<SleepyStatus>("status-sleepy", "/api/status/sleepy", 60);
const discordOn = Boolean(siteConfig.status.discord.userId);
const discord = discordOn
  ? useStatusFeed<DiscordStatus>("status-discord", "/api/status/discord", 60)
  : null;

const activity = computed(() => {
  const d = discord?.data.value;
  if (!d) return null;
  return d.activities[0]?.name ?? d.custom ?? null;
});
</script>

<template>
  <section v-if="sleepy.state.value !== 'fail'" class="card status-mini" aria-label="此刻状态">
    <div class="card-head">
      <Icon name="lucide:activity" class="icon" aria-hidden="true" />此刻
      <NuxtLink class="end" to="/status">详情 →</NuxtLink>
    </div>
    <ul>
      <li v-if="sleepy.data.value">
        <span :class="dotClass(sleepy.data.value.tone)" aria-hidden="true" />
        <span>{{ sleepy.data.value.name }}</span>
        <span class="faint ellipsis">{{ sleepy.data.value.desc }}</span>
      </li>
      <li v-else><span class="skeleton" style="width: 70%; height: 14px" /></li>
      <li v-if="discord?.data.value">
        <span
          :class="dotClass(PRESENCE[discord.data.value.presence].tone)"
          role="img"
          :aria-label="`Discord ${PRESENCE[discord.data.value.presence].label}`"
        />
        <span>Discord</span>
        <span class="faint ellipsis">
          {{ activity ?? PRESENCE[discord.data.value.presence].label }}
        </span>
      </li>
    </ul>
  </section>
</template>
