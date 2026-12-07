<template>
  <button
    v-tip="'粉色配色'"
    type="button"
    class="switch"
    role="switch"
    :aria-checked="palette === 'sakura'"
    aria-label="粉色配色"
    @click="togglePalette"
  >
    <span class="palette-glyph" aria-hidden="true" />
    <span v-if="showLabel">{{ palette === "sakura" ? "樱粉" : "天蓝" }}</span>
  </button>
</template>

<script setup lang="ts">
import { useColorPrefs } from "~/composables/use-color-prefs";

const { showLabel = false } = defineProps<{ showLabel?: boolean }>();
const { palette, togglePalette } = useColorPrefs();
</script>
