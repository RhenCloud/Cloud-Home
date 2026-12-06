<script setup lang="ts">
import StatusCard from "~/components/status/StatusCard.vue";
import { useNow } from "~/composables/use-now";
import { useStatusFeed } from "~/composables/use-status-feed";
import type { SleepyStatus } from "~/types/api";
import { formatAgo } from "~/utils/format";
import { deviceIcon, dotClass } from "~/utils/status";

const { data, state, refresh } = useStatusFeed<SleepyStatus>(
  "status-sleepy",
  "/api/status/sleepy",
  30
);
const now = useNow(15_000);
</script>

<template>
  <StatusCard
    icon="lucide:activity"
    title="在线"
    :state="state"
    fail-text="连不上 sleepy，稍后再试"
    @retry="refresh"
  >
    <template #end>
      <span class="end">
        sleepy<template v-if="data?.updatedAt"> · {{ formatAgo(data.updatedAt, now) }}</template>
      </span>
    </template>
    <template #skeleton>
      <div class="sk-row">
        <span class="skeleton" style="width: 40%; height: 32px" />
        <span class="skeleton" style="width: 75%" />
        <span class="skeleton" style="height: 40px; margin-top: var(--sp-3)" />
      </div>
    </template>
    <template v-if="data">
      <div class="big-status">
        <span :class="dotClass(data.tone)" aria-hidden="true" />
        <span class="label">{{ data.name }}</span>
      </div>
      <p v-if="data.desc" class="status-desc">{{ data.desc }}</p>
      <ul v-if="data.devices.length" class="dev-list">
        <li v-for="d in data.devices" :key="d.id">
          <Icon :name="deviceIcon(d.name)" class="icon" aria-hidden="true" />
          <span class="ellipsis">
            {{ d.name }}<span v-if="d.app" class="app"> · {{ d.app }}</span>
          </span>
          <span
            :class="d.using ? 'dot dot--ok' : 'dot'"
            role="img"
            :aria-label="d.using ? '使用中' : '空闲'"
          />
        </li>
      </ul>
      <p v-else class="dev-none">暂时没有设备在上报</p>
    </template>
  </StatusCard>
</template>
