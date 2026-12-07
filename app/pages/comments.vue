<template>
  <PageColumns aside-label="留言须知">
    <header class="page-head">
      <div>
        <h1>留言</h1>
        <p>想说什么都可以：打个招呼、提个建议，或者报个 bug。</p>
      </div>
    </header>

    <CommentSection v-if="comments.enable" title="留言板" />
    <p v-else class="card empty">
      <Icon name="lucide:message-circle-off" class="icon" aria-hidden="true" />
      留言板暂时关闭了，有事可以发邮件给我。
    </p>

    <template #aside>
      <section class="card" aria-labelledby="comment-rules">
        <h2 id="comment-rules" class="card-head">
          <Icon name="lucide:scroll-text" class="icon" aria-hidden="true" />留言须知
        </h2>
        <ul class="rules">
          <li>
            <Icon name="simple-icons:github" aria-hidden="true" />
            <span>评论基于 GitHub Discussions，需要用 GitHub 账号登录。</span>
          </li>
          <li>
            <Icon name="lucide:file-text" aria-hidden="true" />
            <span>支持 Markdown，代码记得用代码块包起来。</span>
          </li>
          <li>
            <Icon name="lucide:heart" aria-hidden="true" />
            <span>友善交流；广告和攻击性内容会被删除。</span>
          </li>
          <li>
            <Icon name="lucide:link" aria-hidden="true" />
            <span>想交换友链请去<NuxtLink to="/friends">友链页</NuxtLink>申请。</span>
          </li>
          <li>
            <Icon name="lucide:mail" aria-hidden="true" />
            <span>私事请发邮件：<EmailLink :email="email" /></span>
          </li>
        </ul>
      </section>
    </template>
  </PageColumns>
</template>

<script setup lang="ts">
import { definePageMeta } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import CommentSection from "~/components/CommentSection.vue";
import EmailLink from "~/components/EmailLink.vue";
import { siteConfig } from "~/config";

definePageMeta({ layout: "aside" });
usePageSeo({
  title: "留言",
  description: "给 RhenCloud 留言：打个招呼、提建议或报 bug。",
});

const { comments } = siteConfig;
const email = siteConfig.profile.email;
</script>

<style scoped>
.rules {
  display: grid;
  gap: var(--sp-3);
  font-size: var(--fs-sm);
  color: var(--text-2);
}

.rules li {
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr);
  gap: var(--sp-2);
  align-items: start;
  line-height: 1.6;
}

.rules li > :first-child {
  margin-top: 4px;
  color: var(--text-3);
}

.rules a {
  color: var(--primary);
  overflow-wrap: anywhere;
}

.rules a:hover {
  text-decoration: underline;
}
</style>
