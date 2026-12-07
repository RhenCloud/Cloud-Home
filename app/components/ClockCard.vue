<template>
  <section class="card clock-card" aria-label="主人当地时间与天气">
    <div class="clock-time mono-num">
      <template v-if="now">
        {{ parts.hm }}<small>:{{ parts.s }}</small>
      </template>
      <span v-else class="skeleton clock-skeleton" aria-hidden="true" />
    </div>
    <div class="clock-date">
      <span class="mono-num">{{ now ? parts.date : "----–--–--" }}</span>
      <span class="sep" aria-hidden="true"> · </span>{{ utcLabel }} · {{ locale.city }}
    </div>
    <p v-if="offsetText" class="clock-offset">
      <Icon name="lucide:clock" aria-hidden="true" />{{ offsetText }}
    </p>

    <!-- 天气取不到时整行隐藏（DESIGN §8.12），加载中用同高骨架占位 -->
    <div v-if="weather" class="clock-weather">
      <Icon :name="sky.icon" class="wx-icon" aria-hidden="true" />
      <span class="wx-temp mono-num">{{ weather.temp }}°</span>
      <span class="wx-label">{{ sky.label }}</span>
      <span class="wx-meta">
        体感 <span class="mono-num">{{ weather.feelsLike }}°</span> · 湿度
        <span class="mono-num">{{ weather.humidity }}%</span>
      </span>
    </div>
    <div
      v-else-if="status === 'pending' || status === 'idle'"
      class="clock-weather"
      aria-hidden="true"
    >
      <span class="skeleton" style="width: 70%; height: 16px" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useFetch } from "#imports";
import { siteConfig } from "~/config";
import type { Weather } from "~/types/api";
import {
  describeOffset,
  describeWeather,
  formatUtcOffset,
  zoneOffsetMinutes,
} from "~/utils/weather";

const { locale } = siteConfig;

const timeFormat = new Intl.DateTimeFormat("zh-CN", {
  timeZone: locale.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  timeZone: locale.timeZone,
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

/** 站长时区相对 UTC 的偏移；SSR 时也能算（与访客无关） */
const ownerOffset = computed(() => zoneOffsetMinutes(locale.timeZone, now.value ?? new Date()));
const utcLabel = computed(() => formatUtcOffset(ownerOffset.value));

/** 访客与站长的时差：只在客户端算（服务端不知道访客时区） */
const offsetText = computed(() => {
  if (!now.value) return null;
  const visitor = -now.value.getTimezoneOffset();
  return describeOffset(ownerOffset.value - visitor);
});

const { data: weather, status } = useFetch<Weather>("/api/weather", {
  key: "weather",
  server: false,
  lazy: true,
});
const sky = computed(() =>
  weather.value
    ? describeWeather(weather.value.code, weather.value.isDay)
    : describeWeather(0, true)
);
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

.clock-offset {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
  font-size: var(--fs-xs);
  color: var(--accent);
}

.clock-weather {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px var(--sp-2);
  min-height: 24px;
  margin-top: var(--sp-3);
  padding-top: var(--sp-3);
  border-top: 1px dashed var(--line);
  font-size: var(--fs-sm);
}

.wx-icon {
  font-size: 18px;
  color: var(--primary);
}

.wx-temp {
  font-weight: 700;
}

.wx-label {
  color: var(--text-2);
}

.wx-meta {
  margin-left: auto;
  font-size: var(--fs-xs);
  color: var(--text-3);
}
</style>
