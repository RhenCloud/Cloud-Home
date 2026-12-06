<template>
  <div class="stack sponsor">
    <header class="page-head">
      <div>
        <h1>赞助</h1>
        <p>{{ sponsor.intro }}</p>
      </div>
      <div class="end">
        <a class="btn btn--secondary" :href="sponsor.leaderboardUrl" target="_blank" rel="noopener">
          打赏榜<Icon name="lucide:arrow-up-right" />
        </a>
      </div>
    </header>

    <section v-if="links.length" class="region" aria-label="跳转赞助">
      <div class="card-grid card-grid--2">
        <a
          v-for="c in links"
          :key="c.id"
          class="card link-channel"
          :href="c.url"
          target="_blank"
          rel="noopener"
        >
          <span class="logo"><Icon :name="c.icon" aria-hidden="true" /></span>
          <div class="min-w-0">
            <h2 class="card-title">{{ c.label }}</h2>
            <p v-if="c.note" class="item-desc">{{ c.note }}</p>
          </div>
          <Icon name="lucide:arrow-up-right" class="go" aria-hidden="true" />
        </a>
      </div>
    </section>

    <section v-if="current" class="region card qr-card" aria-label="扫码赞助">
      <div class="qr">
        <img v-if="current.image" :src="current.image" :alt="current.label" />
        <QrCode v-else-if="current.qrcodeUrl" :value="current.qrcodeUrl" :label="current.label" />
      </div>
      <div class="qr-info">
        <div v-if="qrcodes.length > 1" class="segmented" role="tablist" aria-label="扫码方式">
          <button
            v-for="c in qrcodes"
            :key="c.id"
            type="button"
            role="tab"
            :aria-selected="c.id === current.id"
            :aria-pressed="c.id === current.id"
            @click="active = c.id"
          >
            <Icon :name="c.icon" aria-hidden="true" />{{ c.label }}
          </button>
        </div>
        <h2 class="card-title">{{ current.label }}</h2>
        <p v-if="current.note" class="muted">{{ current.note }}</p>
      </div>
    </section>

    <section v-if="cryptos.length" class="region card" aria-labelledby="sponsor-crypto">
      <div class="card-head">
        <Icon name="lucide:wallet" class="icon" aria-hidden="true" />
        <h2 id="sponsor-crypto">加密货币</h2>
      </div>
      <ul class="crypto">
        <li v-for="c in cryptos" :key="c.id">
          <div class="crypto-row">
            <span class="coin"><Icon :name="c.icon" aria-hidden="true" /></span>
            <strong>{{ c.symbol }}</strong>
            <span v-if="c.network" class="tag tag--plain">{{ c.network }}</span>
            <code class="ellipsis" :title="c.address">{{ shorten(c.address) }}</code>
            <span class="acts">
              <button
                type="button"
                class="btn btn--secondary btn--icon"
                :aria-label="`${c.symbol} 地址二维码`"
                :aria-expanded="openQr === c.id"
                :aria-controls="`qr-${c.id}`"
                @click="openQr = openQr === c.id ? null : c.id"
              >
                <Icon name="lucide:qr-code" />
              </button>
              <CopyButton :text="c.address" :label="`${c.symbol} 地址`" show-text />
            </span>
          </div>
          <div v-if="openQr === c.id" :id="`qr-${c.id}`" class="crypto-qr">
            <div class="qr qr--sm">
              <QrCode :value="uri(c)" :label="`${c.symbol} 地址二维码`" />
            </div>
            <code>{{ c.address }}</code>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { definePageMeta, useHead } from "#imports";
import CopyButton from "~/components/CopyButton.vue";
import QrCode from "~/components/QrCode.vue";
import { siteConfig } from "~/config";
import type { SponsorChannel } from "~/types/site";

definePageMeta({ layout: "wide" });
useHead({
  title: "赞助",
  meta: [{ name: "description", content: "支持 RhenCloud：扫码、链接或加密货币。" }],
});

type Of<T extends SponsorChannel["type"]> = Extract<SponsorChannel, { type: T }>;

const sponsor = siteConfig.sponsor;
const channels: SponsorChannel[] = sponsor.channels.filter((c) => c.enabled);
const links = channels.filter((c): c is Of<"link"> => c.type === "link");
// 没有图片也没有可生成的链接的扫码渠道无从展示，直接略过
const qrcodes = channels.filter(
  (c): c is Of<"qrcode"> => c.type === "qrcode" && Boolean(c.image || c.qrcodeUrl)
);
const cryptos = channels.filter((c): c is Of<"crypto"> => c.type === "crypto");

const active = ref(qrcodes[0]?.id);
const current = computed(() => qrcodes.find((c) => c.id === active.value));
const openQr = ref<string | null>(null);

/** 地址中间省略：0x12ab…cd34 */
const shorten = (a: string): string => (a.length > 16 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a);
/** 钱包可识别的 URI（bitcoin:…）；没有 scheme 时直接编码地址 */
const uri = (c: Of<"crypto">): string => (c.uriScheme ? `${c.uriScheme}:${c.address}` : c.address);
</script>

<style scoped>
/* DESIGN §8.11：内容区限宽 880px */
.sponsor {
  max-width: 880px;
}

.link-channel {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) auto;
  gap: var(--sp-4);
  align-items: center;
  padding: var(--sp-4);
}

.link-channel .logo {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  font-size: 20px;
}

.link-channel .card-title {
  font-size: var(--fs-base);
}

.link-channel .go {
  font-size: 18px;
  color: var(--text-3);
}

.qr-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--sp-5);
  align-items: center;
}

.qr-info {
  display: grid;
  gap: var(--sp-2);
  justify-items: start;
}

.qr-info .muted {
  font-size: var(--fs-sm);
}

.qr-info .segmented {
  flex-wrap: wrap;
  margin-bottom: var(--sp-2);
}

.qr-info .segmented button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* 二维码永远白底，暗色主题下也要能被扫出来 */
.qr {
  width: 200px;
  height: 200px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: #fff;
}

.qr--sm {
  width: 160px;
  height: 160px;
  padding: 8px;
}

.qr img,
.qr svg {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.card-head h2 {
  font: inherit;
}

.crypto li + li {
  border-top: 1px dashed var(--line);
}

.crypto-row {
  display: grid;
  grid-template-columns: 32px 56px 80px minmax(0, 1fr) auto;
  gap: var(--sp-3);
  align-items: center;
  padding: var(--sp-3) 0;
  font-size: var(--fs-sm);
}

.crypto-row .tag {
  justify-self: start;
}

.crypto li:first-child .crypto-row {
  padding-top: 0;
}

.coin {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: var(--surface-2);
  font-size: 16px;
}

.crypto code {
  font-size: var(--fs-xs);
  color: var(--text-2);
}

.acts {
  display: flex;
  gap: var(--sp-1);
}

.crypto-qr {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-4);
  align-items: center;
  padding: 0 0 var(--sp-4) calc(32px + var(--sp-3));
}

.crypto-qr code {
  flex: 1 1 200px;
  min-width: 0;
  word-break: break-all;
}

@media (max-width: 599px) {
  .qr-card {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    text-align: center;
  }

  .qr-info {
    justify-items: center;
  }

  .crypto-row {
    grid-template-columns: 32px auto minmax(0, 1fr) auto;
    row-gap: var(--sp-1);
  }

  /* 窄屏把地址放到第二行 */
  .crypto-row code {
    grid-column: 2 / -1;
    grid-row: 2;
  }

  .crypto-qr {
    padding-left: 0;
  }
}
</style>
