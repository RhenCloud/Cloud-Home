<script setup lang="ts">
import { computed } from "vue";
import { useCopy } from "~/composables/use-copy";

/**
 * 文章标题（ProseH2/H3/H4 共用）：标题本身仍是指向自己的锚点链接，
 * 右侧多一个「复制本节链接」按钮，悬停标题或键盘聚焦时出现。
 */
const props = defineProps<{ level: 2 | 3 | 4; id?: string }>();

const tag = computed(() => `h${props.level}` as const);
const { state, copy } = useCopy();

function copyLink(): void {
  if (!props.id) return;
  const url = new URL(window.location.href);
  url.hash = props.id;
  void copy(url.toString());
}
</script>

<template>
  <component :is="tag" :id="props.id" class="heading">
    <a v-if="props.id" :href="`#${props.id}`"><slot /></a>
    <slot v-else />
    <button
      v-if="props.id"
      v-tip="state === 'done' ? '已复制链接' : state === 'fail' ? '复制失败' : '复制本节链接'"
      type="button"
      class="heading-link"
      aria-label="复制本节链接"
      @click="copyLink"
    >
      <Icon :name="state === 'done' ? 'lucide:check' : 'lucide:link'" aria-hidden="true" />
    </button>
  </component>
</template>
