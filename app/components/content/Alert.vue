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
  margin: 1.5rem 0;
  padding: 1rem 1.25rem;
  border-left: 3px solid var(--color-primary);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: var(--color-primary-soft);
}

.content-alert[data-type="warning"] {
  border-color: #d97706;
  background: rgb(217 119 6 / 0.1);
}

.content-alert[data-type="error"] {
  border-color: #dc2626;
  background: rgb(220 38 38 / 0.08);
}

.content-alert-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  font-size: var(--text-sm);
  margin-bottom: 0.5rem;
}

.content-alert-body {
  font-size: var(--text-sm);
  line-height: 1.8;
}

.content-alert-body :deep(p) {
  margin: 0;
}
</style>
