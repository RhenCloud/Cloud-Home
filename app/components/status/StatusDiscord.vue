<script setup lang="ts">
import StatusCard from "~/components/status/StatusCard.vue";
import { useNow } from "~/composables/use-now";
import { useStatusFeed } from "~/composables/use-status-feed";
import type { DiscordActivity, DiscordStatus } from "~/types/api";
import { formatElapsed } from "~/utils/format";
import { PRESENCE, dotClass } from "~/utils/status";

const { data, state, refresh } = useStatusFeed<DiscordStatus>(
  "status-discord",
  "/api/status/discord",
  30
);
const now = useNow(1000);

const KIND_ICON: Record<DiscordActivity["kind"], string> = {
  game: "lucide:gamepad-2",
  listening: "lucide:headphones",
  watching: "lucide:tv",
  other: "lucide:code-xml",
};
</script>

<template>
  <StatusCard
    icon="simple-icons:discord"
    title="Discord"
    :state="state"
    fail-text="连不上 Lanyard，稍后再试"
    @retry="refresh"
  >
    <template #end><span class="end">Lanyard</span></template>
    <template #skeleton>
      <div class="discord-user">
        <span class="skeleton discord-avatar" style="border-radius: 50%" />
        <div class="sk-row" style="flex: 1">
          <span class="skeleton" style="width: 45%" />
          <span class="skeleton" style="width: 70%" />
        </div>
      </div>
    </template>
    <template v-if="data">
      <div class="discord-user">
        <div class="discord-avatar">
          <img v-if="data.avatar" :src="data.avatar" alt="" width="52" height="52" />
          <span v-else class="ph" />
          <span
            :class="dotClass(PRESENCE[data.presence].tone)"
            role="img"
            :aria-label="PRESENCE[data.presence].label"
          />
        </div>
        <div class="min-w-0">
          <div class="discord-name ellipsis">
            {{ data.name }}<span>@{{ data.username }}</span>
          </div>
          <div class="status-desc ellipsis">
            {{ data.custom || PRESENCE[data.presence].label }}
          </div>
        </div>
      </div>
      <div v-for="(a, i) in data.activities" :key="i" class="activity">
        <img v-if="a.image" class="art" :src="a.image" alt="" width="52" height="52" />
        <span v-else class="art"><Icon :name="KIND_ICON[a.kind]" aria-hidden="true" /></span>
        <div class="min-w-0">
          <div class="t ellipsis">{{ a.name }}</div>
          <div v-if="a.details" class="s ellipsis">{{ a.details }}</div>
          <div v-if="a.state" class="s ellipsis">{{ a.state }}</div>
          <!-- 部分客户端（如 SPlayer）上报的开始时间在未来，此时不显示 -->
          <div v-if="a.start && a.start <= now" class="s mono-num">
            已持续 {{ formatElapsed((now - a.start) / 1000) }}
          </div>
        </div>
      </div>
    </template>
  </StatusCard>
</template>
