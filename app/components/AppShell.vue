<template>
  <a href="#main" class="skip-link">跳到正文</a>
  <AppRail />
  <div class="shell">
    <div id="main" class="shell-body" tabindex="-1">
      <slot />
    </div>
    <FooterSection />
  </div>
  <AppTabBar />
  <MusicPlayer />
</template>
