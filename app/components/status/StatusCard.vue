<script setup lang="ts">
import { useId } from "vue";
import type { FeedState } from "~/composables/use-status-feed";

// 状态模块共享外壳：卡片头 + 加载 / 失败 / 无数据三态（DESIGN §10）
withDefaults(
  defineProps<{
    icon: string;
    title: string;
    state: FeedState;
    failText: string;
    empty?: boolean;
    emptyText?: string;
  }>(),
  { empty: false, emptyText: "" }
);
defineEmits<{ retry: [] }>();

const id = useId();
</script>

<template>
  <section class="card status-card" :aria-labelledby="id" :aria-busy="state === 'loading'">
    <header class="card-head">
      <Icon :name="icon" class="icon" aria-hidden="true" />
      <h2 :id="id">{{ title }}</h2>
      <slot name="end" />
    </header>
    <slot v-if="state === 'loading'" name="skeleton" />
    <div v-else-if="state === 'fail'" class="empty">
      <Icon name="lucide:cloud-off" class="icon" aria-hidden="true" />
      {{ failText }}
      <button type="button" class="btn btn--ghost" @click="$emit('retry')">
        <Icon name="lucide:refresh-cw" />重试
      </button>
    </div>
    <div v-else-if="empty" class="empty">
      <Icon name="lucide:cloud" class="icon" aria-hidden="true" />
      {{ emptyText }}
    </div>
    <slot v-else />
  </section>
</template>
