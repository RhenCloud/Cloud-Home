<template>
  <button
    v-tip="'暗色主题'"
    type="button"
    class="switch"
    role="switch"
    :aria-checked="theme === 'dark'"
    aria-label="暗色主题"
    @click="toggleTheme"
  >
    <Icon :name="theme === 'dark' ? 'lucide:moon' : 'lucide:sun'" class="icon" />
    <span v-if="showLabel">{{ theme === "dark" ? "暗色" : "亮色" }}</span>
  </button>
</template>

<script setup lang="ts">
import { useColorPrefs } from "~/composables/use-color-prefs";

const { showLabel = false } = defineProps<{ showLabel?: boolean }>();
const { theme, toggleTheme } = useColorPrefs();
</script>
