<template>
  <section
    class="card card--flush profile region rise rise--solid"
    style="--i: 0"
    aria-label="个人资料"
  >
    <div class="banner">
      <!--
        原图 1920×1080。aside 布局主栏最宽约 760px（桌面 1080 − 侧栏 300），窄屏时取视口宽。
        断点只能用 Nuxt Image 的 sm/md/lg…（没有 xs，写了会被忽略，手机就会取 1520 宽图）；
        也不要写比 760px 更大的档，否则桌面会取 1120 宽图（LCP 元素）。
      -->
      <NuxtImg
        :src="profile.banner"
        alt=""
        width="1120"
        height="630"
        sizes="sm:100vw md:760px"
        loading="eager"
        fetchpriority="high"
      />
    </div>
    <div class="profile-body">
      <div class="profile-top">
        <div class="avatar rise" style="--i: 1">
          <!-- 原图 4096×4096 / 600KB，显示 96px：只生成 96 / 192 两档 -->
          <NuxtImg
            :src="profile.avatar"
            :alt="`${profile.name} 的头像`"
            width="96"
            height="96"
            loading="eager"
          />
        </div>
        <div class="profile-actions">
          <NuxtLink class="btn btn--secondary" to="/about">
            <Icon name="lucide:user-round" />关于我
          </NuxtLink>
          <a class="btn btn--secondary btn--icon" href="/rss.xml" aria-label="RSS 订阅">
            <Icon name="lucide:rss" />
          </a>
        </div>
      </div>
      <h1 class="rise" style="--i: 1">
        {{ profile.name }}<span class="name-zh">{{ profile.nameZh }}</span>
      </h1>
      <p class="signature rise" style="--i: 1">
        <span class="prompt" aria-hidden="true">&gt;</span>{{ profile.bio
        }}<span class="caret" aria-hidden="true">▍</span>
      </p>
      <div v-if="profile.chips.length" class="chips rise" style="--i: 2">
        <span
          v-for="chip in profile.chips"
          :key="chip.label"
          class="chip"
          :class="{ 'chip--accent': chip.accent }"
        >
          <Icon :name="chip.icon" />{{ chip.label }}
        </span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { siteConfig } from "~/config";

const profile = siteConfig.profile;
</script>

<style scoped>
.banner {
  position: relative;
  height: 240px;
}

.banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 60% 40%;
  display: block;
}

.banner::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--banner-veil);
}

.profile-body {
  padding: 0 var(--sp-5) var(--sp-5);
}

.profile-top {
  display: flex;
  align-items: flex-end;
  gap: var(--sp-3);
  margin-top: -48px;
  margin-bottom: var(--sp-3);
}

.avatar {
  position: relative;
  width: 96px;
  height: 96px;
  flex: none;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-full);
  border: 4px solid var(--surface);
  display: block;
}

.profile-actions {
  margin-left: auto;
  display: flex;
  gap: var(--sp-2);
}

h1 {
  font-size: var(--fs-hero);
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.02em;
  display: flex;
  align-items: baseline;
  gap: var(--sp-3);
}

.name-zh {
  font-size: var(--fs-lg);
  font-weight: 500;
  color: var(--text-2);
}

.signature {
  margin-top: var(--sp-2);
  color: var(--text-2);
}

.prompt {
  color: var(--accent);
  margin-right: 0.5ch;
  font-weight: 700;
}

.caret {
  color: var(--primary);
  animation: blink 1.1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

.chips {
  margin-top: var(--sp-4);
}

@media (max-width: 899px) {
  .banner {
    height: 160px;
  }

  .profile-body {
    padding: 0 var(--sp-4) var(--sp-4);
  }

  .avatar {
    width: 80px;
    height: 80px;
  }

  .profile-top {
    margin-top: -40px;
  }
}
</style>
