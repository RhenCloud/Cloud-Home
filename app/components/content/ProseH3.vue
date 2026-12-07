<script setup lang="ts">
import ProseHeading from "./ProseHeading.vue";

// 覆盖 @nuxtjs/mdc 的 ProseH3：加「复制本节链接」按钮
defineProps<{ id?: string }>();
</script>

<template>
  <ProseHeading :id="id" :level="3"><slot /></ProseHeading>
</template>
