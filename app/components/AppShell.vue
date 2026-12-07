<template>
  <div class="app-shell">
    <!--
      layout 必须只有一个根节点（注释也算节点，所以写在里面）：否则在不同 layout 之间切换时
      <Transition> 无法处理，整页会渲染成空白（NUXT_E4002）。display: contents 不影响布局。
    -->
    <a href="#main" class="skip-link">跳到正文</a>
    <AppRail />
    <div class="shell">
      <div id="main" class="shell-body" tabindex="-1">
        <slot />
      </div>
      <!-- 页脚在首屏之外：滚到眼前再水合（访问统计、一言也跟着延后请求） -->
      <LazyFooterSection hydrate-on-visible />
    </div>
    <AppTabBar />
    <SearchDialog />
    <BackToTop />
  </div>
</template>

<script setup lang="ts">
import BackToTop from "~/components/BackToTop.vue";
import SearchDialog from "~/components/SearchDialog.vue";
</script>

<style scoped>
.app-shell {
  display: contents;
}
</style>
