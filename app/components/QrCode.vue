<script setup lang="ts">
import { computed } from "vue";
import { encode } from "uqr";

// 用 uqr 编码后自己画成单条 path：不依赖 v-html，SSR 直接出图
const props = defineProps<{ value: string; label: string }>();

const qr = computed(() => {
  const { data, size } = encode(props.value, { border: 1 });
  let d = "";
  data.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) d += `M${x} ${y}h1v1h-1z`;
    })
  );
  return { d, size };
});
</script>

<template>
  <svg
    :viewBox="`0 0 ${qr.size} ${qr.size}`"
    role="img"
    :aria-label="label"
    shape-rendering="crispEdges"
  >
    <rect :width="qr.size" :height="qr.size" fill="#fff" />
    <path :d="qr.d" fill="#000" />
  </svg>
</template>
