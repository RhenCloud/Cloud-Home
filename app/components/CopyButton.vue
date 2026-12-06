<script setup lang="ts">
import { computed } from "vue";
import { useCopy } from "~/composables/use-copy";

const props = withDefaults(defineProps<{ text: string; label: string; showText?: boolean }>(), {
  showText: false,
});
const { state, copy } = useCopy();

const icon = computed(() =>
  state.value === "done" ? "lucide:check" : state.value === "fail" ? "lucide:x" : "lucide:copy"
);
const caption = computed(() =>
  state.value === "done" ? "已复制" : state.value === "fail" ? "复制失败" : "复制"
);
</script>

<template>
  <button
    type="button"
    class="btn btn--secondary"
    :class="{ 'btn--icon': !props.showText }"
    :aria-label="`${caption}${label}`"
    @click="copy(text)"
  >
    <Icon :name="icon" aria-hidden="true" />
    <span v-if="showText" aria-hidden="true">{{ caption }}</span>
  </button>
</template>
