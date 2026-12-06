<script setup lang="ts">
import { computed, ref } from "vue";
import StatusCard from "~/components/status/StatusCard.vue";
import { useStatusFeed } from "~/composables/use-status-feed";
import type { CodingStatus } from "~/types/api";
import { formatHours } from "~/utils/format";

const range = ref<CodingStatus["range"]>("7d");
const { data, state, refresh } = useStatusFeed<CodingStatus>(
  "status-coding",
  () => `/api/status/coding?range=${range.value}`,
  600
);

const RANGES = [
  { id: "7d", label: "近 7 天" },
  { id: "all", label: "全部" },
] as const;

const total = computed(() => {
  const s = data.value?.totalSeconds ?? 0;
  return { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60) };
});
const daily = computed(() => ((data.value?.dailyAverage ?? 0) / 3600).toFixed(1));

// 条形单色系：按排名逐级变浅；Other 由样式统一置灰
const shade = (i: number): number => Math.max(0.4, 1 - i * 0.15);
</script>

<template>
  <StatusCard
    icon="lucide:code-xml"
    title="写代码"
    :state="state"
    fail-text="连不上 Hackatime，稍后再试"
    :empty="data?.totalSeconds === 0"
    empty-text="这段时间没写代码"
    @retry="refresh"
  >
    <template #end>
      <span class="end">
        <span class="segmented" role="group" aria-label="统计范围">
          <button
            v-for="r in RANGES"
            :key="r.id"
            type="button"
            :aria-pressed="range === r.id"
            @click="range = r.id"
          >
            {{ r.label }}
          </button>
        </span>
      </span>
    </template>
    <template #skeleton>
      <div class="sk-row">
        <span class="skeleton" style="width: 55%; height: 32px; margin-bottom: var(--sp-3)" />
        <span v-for="i in 5" :key="i" class="skeleton" style="height: 24px" />
      </div>
    </template>
    <template v-if="data">
      <div class="kpis">
        <div>
          <div class="big-num mono-num">
            {{ total.h }}<small>小时 {{ total.m }} 分</small>
          </div>
          <div class="k">总计</div>
        </div>
        <div>
          <div class="big-num mono-num">{{ daily }}<small>小时</small></div>
          <div class="k">日均</div>
        </div>
      </div>
      <ul class="bars">
        <li v-for="(l, i) in data.languages" :key="l.name" :class="{ other: l.name === 'Other' }">
          <span class="ellipsis">
            <span v-if="l.color" class="lang-dot" :style="{ background: l.color }" />{{ l.name }}
          </span>
          <span class="pct mono-num"
            >{{ formatHours(l.seconds) }} · {{ Math.round(l.percent) }}%</span
          >
          <span class="track" aria-hidden="true">
            <i
              class="fill"
              :style="{
                width: `${l.percent}%`,
                opacity: l.name === 'Other' ? undefined : shade(i),
              }"
            />
          </span>
        </li>
      </ul>
    </template>
  </StatusCard>
</template>
