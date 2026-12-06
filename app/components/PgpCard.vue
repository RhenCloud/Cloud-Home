<script setup lang="ts">
import CopyButton from "~/components/CopyButton.vue";
import { siteConfig } from "~/config";

// 关于页侧栏：PGP 指纹（4 位一组）、复制、下载公钥，公钥全文折叠
const { fingerprint, publicKey, keyUrl } = siteConfig.profile.pgp;
const groups = fingerprint.match(/.{1,4}/g) ?? [fingerprint];
</script>

<template>
  <section class="card pgp-card" aria-labelledby="pgp-card-title">
    <h2 id="pgp-card-title" class="card-head">
      <Icon name="lucide:key-round" class="icon" aria-hidden="true" />PGP 公钥
    </h2>
    <p class="fp mono-num" :aria-label="`指纹 ${fingerprint}`">
      <span v-for="(g, i) in groups" :key="i">{{ g }}</span>
    </p>
    <div class="acts">
      <CopyButton :text="fingerprint" label="指纹" show-text />
      <a class="btn btn--secondary" :href="keyUrl" download>
        <Icon name="lucide:download" />下载
      </a>
    </div>
    <details>
      <summary>查看公钥全文</summary>
      <pre>{{ publicKey }}</pre>
    </details>
  </section>
</template>

<style scoped>
/* 侧栏是 grid：不设 min-width:0 时，展开的公钥会把整列撑出屏幕 */
.pgp-card {
  min-width: 0;
}

.fp {
  display: grid;
  grid-template-columns: repeat(5, auto);
  justify-content: start;
  gap: 2px var(--sp-2);
  font-size: var(--fs-xs);
  color: var(--text-2);
}

.acts {
  display: flex;
  gap: var(--sp-2);
  margin-top: var(--sp-3);
}

.acts .btn {
  height: 32px;
  padding: 0 var(--sp-3);
  font-size: var(--fs-xs);
}

details {
  margin-top: var(--sp-3);
  font-size: var(--fs-xs);
  color: var(--text-3);
}

summary {
  cursor: pointer;
  width: fit-content;
}

summary:hover {
  color: var(--primary);
}

pre {
  max-width: 100%;
  max-height: 240px;
  margin-top: var(--sp-2);
  padding: var(--sp-3);
  overflow: auto;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  font: inherit;
  font-size: 11px;
  line-height: 1.5;
  white-space: pre;
}
</style>
