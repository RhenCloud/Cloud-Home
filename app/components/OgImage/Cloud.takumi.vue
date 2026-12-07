<script setup lang="ts">
/**
 * 站点 OG 图（1200×630，takumi 渲染）：亮色「云上」配色，左侧标题与副标题，右下角头像与站名。
 * 渲染器只支持内联样式与 flex 布局；颜色是 theme.css 亮色 token 的 hex 近似值（takumi 不认 oklch）。
 * 中文字体是 Noto Sans SC 的子集（public/fonts/og，构建前由 scripts/og-font.ts 生成）。只用 400：700 的分片在预渲染时加载不到，
 * 混用会出现同一行里粗细不一的字；头像需要 PNG（渲染器不解码 webp），见 public/og-avatar.png。
 */
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    /** 左上角小标签，如「博客 · Technology」 */
    eyebrow?: string;
    /** 文章日期等 */
    meta?: string;
    siteName?: string;
    avatar?: string;
  }>(),
  {
    title: "RhenCloud",
    description: "",
    eyebrow: "",
    meta: "",
    siteName: "RhenCloud",
    avatar: "",
  }
);
</script>

<template>
  <div
    :style="{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px 80px',
      backgroundColor: '#f3f7fb',
      backgroundImage:
        'radial-gradient(circle at 92% 8%, rgba(56,133,214,0.18), transparent 42%), radial-gradient(circle at 4% 100%, rgba(226,114,154,0.14), transparent 40%)',
      color: '#2a3445',
      fontFamily: 'Noto Sans SC OG',
    }"
  >
    <div :style="{ display: 'flex', flexDirection: 'column', gap: '24px' }">
      <div
        v-if="eyebrow"
        :style="{
          display: 'flex',
          alignSelf: 'flex-start',
          padding: '6px 18px',
          borderRadius: '999px',
          backgroundColor: '#dcebfa',
          color: '#2a6fbf',
          fontSize: '26px',
          fontWeight: 400,
        }"
      >
        {{ eyebrow }}
      </div>
      <div
        :style="{
          display: 'flex',
          fontSize: title.length > 18 ? '60px' : '76px',
          fontWeight: 400,
          lineHeight: 1.25,
          letterSpacing: '-0.01em',
          maxWidth: '1000px',
        }"
      >
        {{ title }}
      </div>
      <div
        v-if="description"
        :style="{
          display: 'flex',
          fontSize: '30px',
          lineHeight: 1.5,
          color: '#5b6576',
          maxWidth: '960px',
        }"
      >
        {{ description }}
      </div>
    </div>

    <div :style="{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }">
      <div :style="{ display: 'flex', alignItems: 'center', gap: '20px' }">
        <img
          v-if="avatar"
          :src="avatar"
          width="72"
          height="72"
          :style="{ borderRadius: '999px', border: '4px solid #ffffff' }"
        />
        <div :style="{ display: 'flex', flexDirection: 'column' }">
          <span :style="{ fontSize: '30px', fontWeight: 700 }">{{ siteName }}</span>
          <span v-if="meta" :style="{ fontSize: '24px', color: '#7a8496' }">{{ meta }}</span>
        </div>
      </div>
      <div
        :style="{
          display: 'flex',
          width: '120px',
          height: '8px',
          borderRadius: '999px',
          backgroundImage: 'linear-gradient(90deg, #3885d6, #e2729a)',
        }"
      />
    </div>
  </div>
</template>
