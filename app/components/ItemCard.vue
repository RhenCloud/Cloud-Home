<script setup lang="ts">
import { computed, ref, watch } from "vue";

// 通用网格单卡（DESIGN §8.7）：左侧 48px 图标/头像，加载失败回退为首字母块。
const props = withDefaults(
  defineProps<{
    href: string;
    title: string;
    desc?: string;
    /** 图片地址；传空字符串表示用首字母块，不传则不显示图标列 */
    image?: string;
    round?: boolean;
    owner?: string | null;
  }>(),
  { desc: "", image: undefined, round: false, owner: null }
);

const failed = ref(false);
watch(
  () => props.image,
  () => (failed.value = false)
);

const initial = computed(() => Array.from(props.title.trim())[0]?.toUpperCase() ?? "?");
</script>

<template>
  <a class="card item-card" :href="href" target="_blank" rel="noopener">
    <template v-if="image !== undefined">
      <img
        v-if="image && !failed"
        class="item-icon"
        :class="{ 'item-icon--round': round }"
        :src="image"
        alt=""
        width="48"
        height="48"
        loading="lazy"
        decoding="async"
        @error="failed = true"
      />
      <span v-else class="item-icon" :class="{ 'item-icon--round': round }" aria-hidden="true">
        {{ initial }}
      </span>
    </template>
    <div>
      <h3 class="card-title">
        <span v-if="owner" class="owner">{{ owner }} /</span>
        {{ title }}
      </h3>
      <p v-if="desc" class="item-desc">{{ desc }}</p>
    </div>
    <div v-if="$slots.foot" class="item-foot">
      <slot name="foot" />
    </div>
  </a>
</template>
