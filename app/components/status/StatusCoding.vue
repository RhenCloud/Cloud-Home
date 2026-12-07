<script setup lang="ts">
import { computed, ref } from "vue";
import StatusCard from "~/components/status/StatusCard.vue";
import { useStatusFeed } from "~/composables/use-status-feed";
import type { CodingStatus } from "~/types/api";
import { formatHours } from "~/utils/format";

// 写代码（Hackatime）：近 7 天按日 / 全部按月的柱状图 + 语言占比条
const range = ref<CodingStatus["range"]>("7d");
const { data, state, switching, refresh } = useStatusFeed<CodingStatus>(
  "status-coding",
  () => `/api/status/coding?range=${range.value}`,
  600
);

const RANGES = [
  { id: "7d", label: "近 7 天" },
  { id: "all", label: "全部" },
] as const;

const hm = (s: number): { h: number; m: number } => ({
  h: Math.floor(s / 3600),
  m: Math.floor((s % 3600) / 60),
});

const total = computed(() => hm(data.value?.totalSeconds ?? 0));

/** 第二个指标：7 天看日均；全部的日均被多年前的空白期稀释，改看近 12 个月合计 */
const second = computed(() => {
  const d = data.value;
  if (!d) return { value: "0", unit: "小时", label: "" };
  if (d.range === "7d")
    return { value: (d.dailyAverage / 3600).toFixed(1), unit: "小时", label: "日均" };
  const year = d.bars.reduce((n, b) => n + b.seconds, 0);
  return { value: String(Math.round(year / 3600)), unit: "小时", label: "近 12 个月" };
});

const max = computed(() => Math.max(1, ...(data.value?.bars.map((b) => b.seconds) ?? [1])));

/** 柱顶数值：7 天保留一位小数，按月取整 */
const barValue = (s: number): string =>
  range.value === "7d" ? (s / 3600).toFixed(1) : String(Math.round(s / 3600));

const chartLabel = computed(() =>
  (data.value?.bars ?? []).map((b) => `${b.key} ${formatHours(b.seconds)}`).join("，")
);

/** 环形图与图例联动：悬停任一边，另一边对应项一起高亮 */
const hovered = ref<string | null>(null);
const focus = computed(
  () =>
    data.value?.languages.find((l) => l.name === hovered.value) ?? data.value?.languages[0] ?? null
);

// 语言环形图单色系：按排名逐级变浅；Other 由样式统一置灰（DESIGN §8.10 不用品牌色）
const shade = (i: number): number => Math.max(0.3, 1 - i * 0.15);

const R = 46;
const C = 2 * Math.PI * R;
/** 每段之间留 1.5 单位缝隙；只有一段时不留 */
const segments = computed(() => {
  const langs = data.value?.languages ?? [];
  const gap = langs.length > 1 ? 1.5 : 0;
  let offset = 0;
  return langs.map((l, i) => {
    const full = (l.percent / 100) * C;
    const seg = { ...l, offset, len: Math.max(0, full - gap), opacity: shade(i) };
    offset += full;
    return seg;
  });
});
const donutLabel = computed(
  () =>
    "语言占比：" +
    (data.value?.languages ?? []).map((l) => `${l.name} ${Math.round(l.percent)}%`).join("，")
);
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
        <span class="skeleton" style="width: 55%; height: 32px" />
        <span class="skeleton" style="height: 132px; margin-top: var(--sp-3)" />
        <span class="skeleton" style="height: 8px; margin-top: var(--sp-3)" />
      </div>
    </template>

    <div v-if="data" class="coding-body" :class="{ switching }" :aria-busy="switching">
      <div class="kpis">
        <div>
          <div class="big-num mono-num">
            {{ total.h }}<small>小时 {{ total.m }} 分</small>
          </div>
          <div class="k">{{ data.range === "7d" ? "近 7 天" : "累计" }}</div>
        </div>
        <div>
          <div class="big-num mono-num">
            {{ second.value }}<small>{{ second.unit }}</small>
          </div>
          <div class="k">{{ second.label }}</div>
        </div>
      </div>

      <div
        class="bar-chart"
        :class="`bar-chart--${data.range}`"
        role="img"
        :aria-label="`每${data.range === '7d' ? '天' : '月'}时长：${chartLabel}`"
      >
        <div
          v-for="b in data.bars"
          :key="b.key"
          v-tip="`${b.key} · ${formatHours(b.seconds)}`"
          class="bar-col"
          :class="{ current: b.current }"
        >
          <span class="bar-val mono-num">{{ b.seconds ? barValue(b.seconds) : "" }}</span>
          <span class="bar" :style="{ height: `${(b.seconds / max) * 100}%` }" />
          <span class="bar-label">{{ b.label }}</span>
        </div>
      </div>
      <p class="chart-unit">单位：小时{{ data.range === "7d" ? " / 天（UTC）" : " / 月" }}</p>

      <div
        v-if="data.languages.length"
        class="langs"
        :class="{ 'has-hover': hovered !== null }"
        @pointerleave="hovered = null"
      >
        <svg class="donut" viewBox="0 0 120 120" role="img" :aria-label="donutLabel">
          <circle class="donut-track" cx="60" cy="60" :r="R" />
          <circle
            v-for="seg in segments"
            :key="seg.name"
            v-tip="`${seg.name} · ${formatHours(seg.seconds)} · ${Math.round(seg.percent)}%`"
            class="donut-seg"
            :class="{ other: seg.name === 'Other', on: hovered === seg.name }"
            cx="60"
            cy="60"
            :r="R"
            :stroke-dasharray="`${seg.len} ${C - seg.len}`"
            :stroke-dashoffset="-seg.offset"
            :style="{ '--seg-o': seg.name === 'Other' ? undefined : seg.opacity }"
            @pointerenter="hovered = seg.name"
          />
          <!-- 中心默认显示第一名，悬停时换成当前语言 -->
          <text x="60" y="56" class="donut-top">{{ focus?.name }}</text>
          <text x="60" y="74" class="donut-pct mono-num">
            {{ Math.round(focus?.percent ?? 0) }}%
          </text>
        </svg>
        <ul class="lang-legend">
          <li
            v-for="(l, i) in data.languages"
            :key="l.name"
            :class="{ other: l.name === 'Other', on: hovered === l.name }"
            @pointerenter="hovered = l.name"
          >
            <span
              class="swatch"
              :style="{ opacity: l.name === 'Other' ? undefined : shade(i) }"
              aria-hidden="true"
            />
            <span class="ellipsis">{{ l.name }}</span>
            <span class="mono-num faint">{{ formatHours(l.seconds) }}</span>
            <span class="mono-num pct">{{ Math.round(l.percent) }}%</span>
          </li>
        </ul>
      </div>
    </div>
  </StatusCard>
</template>
