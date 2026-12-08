<template>
  <div class="stack">
    <header class="page-head">
      <div>
        <h1>友链</h1>
        <p>散落在互联网各处的朋友们。随机排列，不分先后。</p>
      </div>
      <div class="end">
        <button type="button" class="btn btn--primary" @click="apply?.open()">
          <Icon name="lucide:user-plus" />申请友链
        </button>
      </div>
    </header>

    <section class="region" aria-labelledby="friends-all">
      <div class="section-title">
        <h2 id="friends-all">朋友们</h2>
        <span class="faint mono-num">{{ friends.length }}</span>
      </div>
      <div class="card-grid">
        <ItemCard
          v-for="friend in friends"
          :key="friend.url"
          :href="friend.url"
          :title="friend.name"
          :desc="friend.desc"
          :image="friend.avatar"
          round
        />
      </div>
    </section>

    <section class="region" aria-labelledby="friends-me">
      <div class="section-title"><h2 id="friends-me">本站信息</h2></div>
      <div class="card site-info">
        <p class="muted">
          先在你的站点加上本站，再点上方「申请友链」，或者直接在下方评论区按格式留言。互访正常、内容健康即可。
        </p>
        <div v-for="row in info" :key="row.key" class="field">
          <label :for="`me-${row.key}`">{{ row.label }}</label>
          <div class="copy-row">
            <input :id="`me-${row.key}`" class="input" :value="row.value" readonly />
            <CopyButton :text="row.value" :label="row.label" />
          </div>
        </div>
      </div>
    </section>

    <CommentSection title="评论 · 友链申请">
      <div class="apply-intro">
        <p>
          也可以直接在这里评论申请友链：复制下面的模板，填好你的站点信息后发出。处理后会在评论里回复你。
        </p>
        <div class="apply-template">
          <pre><code>{{ template }}</code></pre>
          <CopyButton :text="template" label="申请模板" show-text />
        </div>
      </div>
    </CommentSection>

    <FriendApplyDialog ref="apply" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from "vue";
import { definePageMeta } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import CommentSection from "~/components/CommentSection.vue";
import CopyButton from "~/components/CopyButton.vue";
import FriendApplyDialog from "~/components/FriendApplyDialog.vue";
import ItemCard from "~/components/ItemCard.vue";
import { siteConfig } from "~/config";

definePageMeta({ layout: "wide" });
usePageSeo({
  title: "友链",
  description: "RhenCloud 的朋友们，以及申请友链的方式。",
});

const apply = useTemplateRef<InstanceType<typeof FriendApplyDialog>>("apply");

// SSR/预渲染输出原顺序，客户端挂载后随机洗牌：直接打乱 SSR 顺序会造成 hydration 不匹配
const friends = ref([...siteConfig.friends]);

/** Fisher–Yates 洗牌，原地随机重排 */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j] as T, arr[i] as T];
  }
  return arr;
}

onMounted(() => {
  shuffle(friends.value);
});

const absolute = (path: string): string =>
  /^(https?:)?\/\//.test(path) ? path : new URL(path, siteConfig.siteMeta.url).href;

/** 评论申请模板：与申请表单的字段一致，方便统一处理 */
const template = [
  "【友链申请】",
  "名称：",
  "链接：https://",
  "描述：",
  "头像：https://",
  "想说的话：",
].join("\n");

const info = [
  {
    key: "title",
    label: "站名",
    value: siteConfig.siteMeta.title,
  },
  {
    key: "name",
    label: "名称",
    value: `${siteConfig.profile.nameZh} / ${siteConfig.profile.name}`,
  },
  { key: "url", label: "链接", value: siteConfig.siteMeta.url },
  { key: "desc", label: "描述", value: siteConfig.profile.bio },
  { key: "avatar", label: "头像", value: absolute(siteConfig.profile.avatar) },
];
</script>

<style scoped>
.site-info {
  display: grid;
  gap: var(--sp-3);
  max-width: 640px;
}

.site-info > p {
  font-size: var(--fs-sm);
  margin-bottom: var(--sp-1);
}

.copy-row {
  display: flex;
  gap: var(--sp-2);
}

.copy-row .input {
  flex: 1;
  min-width: 0;
}

.apply-intro {
  display: grid;
  gap: var(--sp-3);
  font-size: var(--fs-sm);
  color: var(--text-2);
}

.apply-template {
  position: relative;
  max-width: 480px;
}

.apply-template pre {
  margin: 0;
  padding: var(--sp-3) var(--sp-4);
  overflow-x: auto;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  font: inherit;
  font-size: var(--fs-sm);
  line-height: 1.7;
  color: var(--text);
}

.apply-template .btn {
  position: absolute;
  top: var(--sp-2);
  right: var(--sp-2);
  height: 30px;
  padding: 0 var(--sp-3);
  font-size: var(--fs-xs);
}
</style>
