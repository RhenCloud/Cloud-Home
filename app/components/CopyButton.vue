<script setup lang="ts">
import { useCopy } from "~/composables/use-copy";

defineProps<{ text: string; label: string }>();
const { state, copy } = useCopy();
</script>

<template>
  <button
    type="button"
    class="btn btn--secondary btn--icon"
    :aria-label="state === 'done' ? `已复制${label}` : `复制${label}`"
    @click="copy(text)"
  >
    <Icon :name="state === 'done' ? 'lucide:check' : 'lucide:copy'" aria-hidden="true" />
  </button>
</template>
