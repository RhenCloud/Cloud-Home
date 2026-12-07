<script setup lang="ts">
import { computed } from "vue";
import { emailDisplay, emailHref } from "~/utils/email";

/** 防采集的邮箱链接：显示 i [at] rhen.cloud，点击经 /api/b64email 跳到 mailto:（见 utils/email.ts） */
const { email, label = "" } = defineProps<{ email: string; label?: string }>();

const href = computed(() => emailHref(email));
const text = computed(() => label || emailDisplay(email));
</script>

<template>
  <a :href="href" rel="nofollow">{{ text }}</a>
</template>
