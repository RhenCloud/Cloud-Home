<script setup lang="ts">
import { computed } from "vue";

type AlertType = "question" | "info" | "warning" | "error";

const props = withDefaults(
  defineProps<{
    type?: AlertType;
    title?: string;
  }>(),
  { type: "info", title: "" }
);

const defaultTitles: Record<AlertType, string> = {
  question: "问题",
  info: "提示",
  warning: "警告",
  error: "错误",
};

const title = computed(() => props.title || defaultTitles[props.type]);
const iconName = computed(
  () =>
    ({
      question: "lucide:circle-help",
      info: "lucide:info",
      warning: "lucide:triangle-alert",
      error: "lucide:circle-x",
    })[props.type]
);
</script>

<template>
  <aside class="content-alert" :data-type="type" role="note">
    <div class="content-alert-title">
      <Icon :name="iconName" />
      <span>{{ title }}</span>
    </div>
    <div class="content-alert-body"><slot /></div>
  </aside>
</template>

<style scoped>
.content-alert {
  --tone: var(--primary);
  margin: 1.5em 0;
  padding: var(--sp-3) var(--sp-4);
  border-left: 3px solid var(--tone);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: color-mix(in oklch, var(--tone) 12%, transparent);
}

.content-alert[data-type="warning"] {
  --tone: var(--warn);
}

.content-alert[data-type="error"] {
  --tone: var(--danger);
}

.content-alert-title {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  margin-bottom: var(--sp-1);
  font-size: var(--fs-sm);
  font-weight: 700;
}

.content-alert-title :deep(svg),
.content-alert-title .iconify {
  color: var(--tone);
}

.content-alert-body {
  font-size: var(--fs-sm);
  line-height: 1.8;
}

.content-alert-body :deep(p) {
  margin: 0;
}
</style>
