<template>
  <section class="card" aria-label="主人当地时间">
    <div class="clock-time mono-num">
      <template v-if="now">
        {{ parts.hm }}<small>:{{ parts.s }}</small>
      </template>
      <span v-else class="skeleton clock-skeleton" aria-hidden="true" />
    </div>
    <div class="clock-date">
      <span class="mono-num">{{ now ? parts.date : "----–--–--" }}</span>
      <span class="sep" aria-hidden="true"> · </span>UTC+8 · {{ city }}
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

const { city = "天津" } = defineProps<{ city?: string }>();

const TIME_ZONE = "Asia/Shanghai";

const timeFormat = new Intl.DateTimeFormat("zh-CN", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
});

// SSR 与首帧不渲染时间，避免水合不一致；挂载后每秒刷新。
const now = ref<Date | null>(null);
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  now.value = new Date();
  timer = setInterval(() => {
    now.value = new Date();
  }, 1000);
});

onBeforeUnmount(() => clearInterval(timer));

const parts = computed(() => {
  if (!now.value) return { hm: "", s: "", date: "" };
  const get = (list: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string =>
    list.find((p) => p.type === type)?.value ?? "";
  const t = timeFormat.formatToParts(now.value);
  const d = dateFormat.formatToParts(now.value);
  return {
    hm: `${get(t, "hour")}:${get(t, "minute")}`,
    s: get(t, "second"),
    date: `${get(d, "year")}-${get(d, "month")}-${get(d, "day")} ${get(d, "weekday")}`,
  };
});
</script>

<style scoped>
.clock-time {
  font-size: var(--fs-2xl);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  min-height: 1em;
}

.clock-time small {
  font-size: var(--fs-sm);
  font-weight: 400;
  color: var(--text-3);
  margin-left: 2px;
}

.clock-skeleton {
  display: inline-block;
  width: 5ch;
  height: 0.9em;
}

.clock-date {
  font-size: var(--fs-xs);
  color: var(--text-3);
  margin-top: var(--sp-2);
}
</style>
