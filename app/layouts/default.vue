<template>
  <div class="relative min-h-screen flex flex-col">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-if="contact?.customHtml" v-html="customHeaderHtml" />
    <div class="app-shell" :style="backgroundStyle">
      <div class="background-overlay" :style="overlayStyle" />
      <button
        class="background-toggle"
        :title="hideComponents ? '显示内容' : '隐藏内容'"
        :class="{ active: hideComponents }"
        @click="hideComponents = !hideComponents"
      >
        <span class="toggle-icon">{{ hideComponents ? "👁️" : "🙈" }}</span>
        <span class="toggle-label">{{ hideComponents ? "显示" : "隐藏" }}</span>
      </button>
      <div class="content-stack">
        <Transition name="fade-down">
          <main v-if="!hideComponents" key="content" class="app-body">
            <NuxtPage />
          </main>
        </Transition>
        <Transition name="fade-up">
          <PageSwitcher v-if="!hideComponents" key="switcher" />
        </Transition>
        <Transition name="fade-down">
          <FooterSection v-if="!hideComponents" key="footer" :contact="contact" />
        </Transition>
      </div>
      <MusicPlayer />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import PageSwitcher from "~/components/PageSwitcher.vue";
import FooterSection from "~/components/FooterSection.vue";
import MusicPlayer from "~/components/MusicPlayer.vue";
import { siteConfig } from "~/config";

const customHeaderHtml = siteConfig.header.customHtml;
const contact = siteConfig.footer;
const bg = siteConfig.appearance.background;

/**
 * 背景图属渐进增强：SSR 与客户端首帧均不渲染图片（mounted=false），
 * 挂载后由 matchMedia 决定桌面/移动图，杜绝 hydration mismatch。
 * matchMedia 监听替代 resize 轮询，仅跨断点时触发。
 */
const mounted = ref(false);
const isMobile = ref(false);
const hideComponents = ref(false);

let mediaQuery: MediaQueryList | null = null;
const onMediaChange = (e: MediaQueryListEvent) => {
  isMobile.value = e.matches;
};

onMounted(() => {
  mediaQuery = window.matchMedia("(max-width: 768px)");
  isMobile.value = mediaQuery.matches;
  mediaQuery.addEventListener("change", onMediaChange);
  mounted.value = true;
});

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener("change", onMediaChange);
});

const getBackgroundImage = () => {
  if (!bg.enable || !mounted.value) return undefined;
  const image = isMobile.value && bg.mobileImage ? bg.mobileImage : bg.image;
  if (!image) return undefined;
  return image.startsWith("http") ? image : `/${image}`;
};

const backgroundStyle = computed(() => ({ backgroundColor: "#0f1629" }));

const overlayStyle = computed(() => {
  const imageUrl = getBackgroundImage();
  if (!imageUrl) return {};
  return {
    backgroundImage: `linear-gradient(${bg.overlay}, ${bg.overlay}), url('${imageUrl}')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundAttachment: "fixed",
    filter: bg.blur ? `blur(${bg.blur}px)` : undefined,
  };
});
</script>
