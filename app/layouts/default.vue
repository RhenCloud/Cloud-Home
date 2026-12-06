<template>
  <div class="relative min-h-screen flex flex-col">
    <div class="app-shell">
      <div class="content-stack">
        <main class="app-body">
          <NuxtPage />
        </main>
        <PageSwitcher />
        <FooterSection :contact="contact" />
      </div>
      <MusicPlayer />
    </div>
  </div>
</template>

<script setup lang="ts">
import PageSwitcher from "~/components/PageSwitcher.vue";
import FooterSection from "~/components/FooterSection.vue";
import MusicPlayer from "~/components/MusicPlayer.vue";
import { siteConfig } from "~/config";

const contact = siteConfig.footer;
</script>
