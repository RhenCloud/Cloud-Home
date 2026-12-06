<template>
  <section class="card card--flush profile region rise" style="--i: 0" aria-label="个人资料">
    <div class="banner">
      <NuxtImg :src="profile.banner" alt="" loading="eager" fetchpriority="high" />
    </div>
    <div class="profile-body">
      <div class="profile-top">
        <div class="avatar rise" style="--i: 1">
          <NuxtImg :src="profile.avatar" :alt="`${profile.name} 的头像`" loading="eager" />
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
      <h1 class="rise" style="--i: 1">{{ profile.name }}</h1>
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
