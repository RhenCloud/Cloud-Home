<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from "vue";
import StatusCard from "~/components/status/StatusCard.vue";
import { useStatusFeed } from "~/composables/use-status-feed";
import type { ContributionDay, GithubContributions } from "~/types/api";

// GitHub 贡献热力图（过去一年）：列 = 周（周日起），行 = 星期，与 GitHub 个人页一致
const { data, state, refresh } = useStatusFeed<GithubContributions>(
  "status-github",
  "/api/status/github",
  3600
);

type Cell = ContributionDay | null;

/** 按周切列；第一列前面用空格子补齐到周日 */
const weeks = computed<Cell[][]>(() => {
  const days = data.value?.days ?? [];
  const first = days[0];
  if (!first) return [];
  const pad = new Date(`${first.date}T00:00:00Z`).getUTCDay();
  const cells: Cell[] = [...Array<Cell>(pad).fill(null), ...days];
  const out: Cell[][] = [];
  for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
  return out;
});

/** 月份标签：某列里出现某月 1 号（或第一列）时标出该月 */
const months = computed(() =>
  weeks.value
    .map((week, col) => {
      const d = week.find((c) => c && (c.date.endsWith("-01") || col === 0));
      return d ? { col, label: `${Number(d.date.slice(5, 7))}月` } : null;
    })
    .filter((m): m is { col: number; label: string } => m !== null)
    // 第一列若离下个月太近，两个标签会重叠，丢掉前一个
    .filter((m, i, list) => !(i === 0 && (list[1]?.col ?? 99) - m.col < 3))
);

const busiest = computed(() =>
  (data.value?.days ?? []).reduce<ContributionDay | null>(
    (top, d) => (!top || d.count > top.count ? d : top),
    null
  )
);

const tip = (c: ContributionDay): string =>
  `${c.date} · ${c.count ? `${c.count} 次贡献` : "没有贡献"}`;

// 窄屏横向滚动时默认停在最右（最近几周）
const scroller = useTemplateRef<HTMLElement>("scroller");
watch(weeks, async () => {
  await nextTick();
  if (scroller.value) scroller.value.scrollLeft = scroller.value.scrollWidth;
});
</script>

<template>
  <StatusCard
    icon="simple-icons:github"
    title="GitHub 贡献"
    :state="state"
    fail-text="连不上 GitHub，稍后再试"
    :empty="data?.total === 0"
    empty-text="过去一年没有公开贡献"
    @retry="refresh"
  >
    <template #end>
      <a v-if="data" class="end" :href="data.profileUrl" target="_blank" rel="noopener">
        过去一年 · <span class="mono-num">{{ data.total.toLocaleString("en-US") }}</span> 次 ↗
      </a>
    </template>
    <template #skeleton>
      <span class="skeleton" style="display: block; height: 112px" />
    </template>

    <template v-if="data">
      <div ref="scroller" class="heat-scroll">
        <div class="heat-grid" :style="{ '--weeks': weeks.length }">
          <div class="heat-months" aria-hidden="true">
            <span v-for="m in months" :key="m.col" :style="{ gridColumn: m.col + 1 }">
              {{ m.label }}
            </span>
          </div>
          <div class="heat-days" aria-hidden="true">
            <span style="grid-row: 2">一</span>
            <span style="grid-row: 4">三</span>
            <span style="grid-row: 6">五</span>
          </div>
          <div
            class="heat"
            role="img"
            :aria-label="`过去一年共 ${data.total} 次贡献${busiest ? `，最多的一天是 ${busiest.date}（${busiest.count} 次）` : ''}`"
          >
            <template v-for="(week, col) in weeks" :key="col">
              <i
                v-for="(c, row) in week"
                :key="`${col}-${row}`"
                :data-l="c ? c.level : undefined"
                :class="{ pad: !c }"
                :title="c ? tip(c) : undefined"
              />
            </template>
          </div>
        </div>
      </div>
      <div class="heat-foot">
        <span v-if="busiest?.count" class="faint">
          最多的一天：<span class="mono-num">{{ busiest.date }}</span> ·
          <span class="mono-num">{{ busiest.count }}</span> 次
        </span>
        <span class="heat-legend" aria-hidden="true">
          少<i data-l="0" /><i data-l="1" /><i data-l="2" /><i data-l="3" /><i data-l="4" />多
        </span>
      </div>
    </template>
  </StatusCard>
</template>
