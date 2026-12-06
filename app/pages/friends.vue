<template>
  <div class="stack">
    <header class="page-head">
      <div>
        <h1>友链</h1>
        <p>散落在互联网各处的朋友们。按添加顺序排列。</p>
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
        <p class="muted">先在你的站点加上本站，再点上方「申请友链」。互访正常、内容健康即可。</p>
        <div v-for="row in info" :key="row.key" class="field">
          <label :for="`me-${row.key}`">{{ row.label }}</label>
          <div class="copy-row">
            <input :id="`me-${row.key}`" class="input" :value="row.value" readonly />
            <CopyButton :text="row.value" :label="row.label" />
          </div>
        </div>
      </div>
    </section>

    <FriendApplyDialog ref="apply" />
  </div>
</template>

<script setup lang="ts">
import { useTemplateRef } from "vue";
import { definePageMeta, useHead } from "#imports";
import CopyButton from "~/components/CopyButton.vue";
import FriendApplyDialog from "~/components/FriendApplyDialog.vue";
import ItemCard from "~/components/ItemCard.vue";
import { siteConfig } from "~/config";

definePageMeta({ layout: "wide" });
useHead({
  title: "友链",
  meta: [{ name: "description", content: "RhenCloud 的朋友们，以及申请友链的方式。" }],
});

const apply = useTemplateRef<InstanceType<typeof FriendApplyDialog>>("apply");
const friends = siteConfig.friends;

const absolute = (path: string): string =>
  /^(https?:)?\/\//.test(path) ? path : new URL(path, siteConfig.siteMeta.url).href;

const info = [
  { key: "name", label: "名称", value: siteConfig.profile.name },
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
</style>
