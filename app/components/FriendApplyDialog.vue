<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from "vue";
import { siteConfig } from "~/config";
import type { FriendApplyConfig } from "~/types/site";
import { emailDisplay, safeHref } from "~/utils/email";

type FriendForm = {
  name: string;
  url: string;
  email: string;
  desc: string;
  avatar: string;
  message: string;
  /** 蜜罐：对真人隐藏，机器人填充会被服务端静默拒绝 */
  website: string;
};

const empty = (): FriendForm => ({
  name: "",
  url: "",
  email: "",
  desc: "",
  avatar: "",
  message: "",
  website: "",
});

/**
 * 友链申请三种方式（app/config/content.ts 的 friendApply.mode）：
 * - form：表单 → /api/send-mail（SMTP 发信给站长）
 * - discord：同一表单 → /api/discord-hook（服务端代理到 Discord webhook）
 * - email：禁用表单，显示站长邮箱（防采集写法），由申请者自行发邮件
 */
// 显式放宽到配置类型：satisfies 保留 "form" 字面量，直接赋给 const 会被控制流收窄成死代码
const mode = siteConfig.friendApply.mode as FriendApplyConfig["mode"];

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const form = reactive<FriendForm>(empty());
const phase = ref<"edit" | "sending" | "done" | "fail">("edit");

/** 表单提交的服务端端点：form 发信、discord 走 webhook 代理 */
const endpoint = mode === "discord" ? "/api/discord-hook" : "/api/send-mail";

/** email 模式：申请者手动发信的模板（与 friends 页评论模板一致，附联系邮箱字段） */
const mailTemplate = [
  "【友链申请】",
  "名称：",
  "链接：https://",
  "邮箱：",
  "描述：",
  "头像：https://",
  "想说的话：",
].join("\n");

/** mailto 链接带预填主题与正文；safeHref 会换成站内防采集跳转 */
const mailHref = computed(() =>
  safeHref(
    `mailto:${siteConfig.profile.email}?subject=${encodeURIComponent("友链申请")}&body=${encodeURIComponent(mailTemplate)}`
  )
);
const displayEmail = computed(() => emailDisplay(siteConfig.profile.email));

function open(): void {
  if (phase.value === "done") phase.value = "edit";
  dialog.value?.showModal();
}

function close(): void {
  dialog.value?.close();
}

async function submit(): Promise<void> {
  phase.value = "sending";
  try {
    await $fetch(endpoint, { method: "POST", body: { ...form } });
    Object.assign(form, empty());
    phase.value = "done";
  } catch (e) {
    console.error(e);
    phase.value = "fail";
  }
}

defineExpose({ open });
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="dialog" aria-labelledby="friend-apply-title" @click.self="close">
      <div class="dialog-panel">
        <header class="dialog-head">
          <h2 id="friend-apply-title">申请友链</h2>
          <button type="button" class="btn btn--ghost btn--icon" aria-label="关闭" @click="close">
            <Icon name="lucide:x" />
          </button>
        </header>

        <!-- email 模式：不发请求，展示站长邮箱，申请者自行发信 -->
        <div v-if="mode === 'email'" class="mail-panel">
          <p class="muted">
            本站暂未开放在线申请表单，请按下面的格式直接发邮件给站长。复制模板、填好信息后发送即可。
          </p>
          <div class="mail-addr">
            <Icon name="lucide:mail" />
            <span class="mail-text">{{ displayEmail }}</span>
            <CopyButton :text="siteConfig.profile.email" label="站长邮箱" />
          </div>
          <div class="mail-template">
            <pre><code>{{ mailTemplate }}</code></pre>
            <CopyButton :text="mailTemplate" label="申请模板" />
          </div>
          <div class="dialog-actions">
            <p class="help" />
            <button type="button" class="btn btn--ghost" @click="close">取消</button>
            <a class="btn btn--primary" :href="mailHref" rel="nofollow">
              <Icon name="lucide:send" />发邮件
            </a>
          </div>
        </div>

        <div v-else-if="phase === 'done'" class="empty">
          <Icon name="lucide:mail-check" class="icon" />
          <p>
            {{
              mode === "discord"
                ? "申请已发出。审核通过后会添加你的站点。"
                : "申请已发出。审核通过后会邮件通知你。"
            }}
          </p>
          <button type="button" class="btn btn--secondary" @click="close">好的</button>
        </div>

        <form v-else class="dialog-form" @submit.prevent="submit">
          <div class="field span-2">
            <label for="fa-name">网站名称</label>
            <input
              id="fa-name"
              v-model="form.name"
              class="input"
              required
              autofocus
              autocomplete="off"
            />
          </div>
          <div class="field">
            <label for="fa-url">网站链接</label>
            <input
              id="fa-url"
              v-model="form.url"
              class="input"
              type="url"
              required
              placeholder="https://"
            />
          </div>
          <div class="field">
            <label for="fa-email">联系邮箱</label>
            <input
              id="fa-email"
              v-model="form.email"
              class="input"
              type="email"
              required
              autocomplete="email"
            />
          </div>
          <div class="field">
            <label for="fa-desc">一句话描述 <span class="faint">可选</span></label>
            <input id="fa-desc" v-model="form.desc" class="input" />
          </div>
          <div class="field">
            <label for="fa-avatar">头像链接 <span class="faint">可选</span></label>
            <input
              id="fa-avatar"
              v-model="form.avatar"
              class="input"
              type="url"
              placeholder="https://"
            />
          </div>
          <div class="field span-2">
            <label for="fa-msg">想说的话 <span class="faint">可选，50 字内</span></label>
            <textarea id="fa-msg" v-model="form.message" class="input" maxlength="50" />
          </div>

          <!-- 蜜罐：移出屏幕而非 display:none，机器人仍会填写。
               字段名不能是 website/url/homepage 等标准名：浏览器与密码管理器
               （Bitwarden/1Password/LastPass，多无视 autocomplete=off）会把真人
               的资料自动填进去造成误伤，服务端会静默丢弃真人申请。
               autocomplete=new-password 是规范允许的“不要自动填充”信号，
               data-* 属性覆盖主流密码管理器的忽略标记。 -->
          <input
            v-model="form.website"
            class="honeypot"
            type="text"
            name="hp_check_field"
            tabindex="-1"
            autocomplete="new-password"
            data-lpignore="true"
            data-1p-ignore="true"
            data-bwignore="true"
            data-form-type="other"
            aria-hidden="true"
          />

          <div class="dialog-actions span-2">
            <p class="help" :class="{ 'is-error': phase === 'fail' }" role="status">
              {{ phase === "fail" ? "发送失败，稍后再试，或在下方评论区按格式留言。" : "" }}
            </p>
            <button type="button" class="btn btn--ghost" @click="close">取消</button>
            <button type="submit" class="btn btn--primary" :disabled="phase === 'sending'">
              {{ phase === "sending" ? "发送中…" : "提交申请" }}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.mail-panel {
  display: grid;
  gap: var(--sp-4);
}

.mail-panel > .muted {
  font-size: var(--fs-sm);
}

.mail-addr {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}

.mail-addr .iconify {
  color: var(--primary);
  flex-shrink: 0;
}

.mail-text {
  flex: 1;
  min-width: 0;
  font-weight: 600;
  user-select: all;
}

.mail-template {
  position: relative;
}

.mail-template pre {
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

.mail-template .btn {
  position: absolute;
  top: var(--sp-2);
  right: var(--sp-2);
  height: 30px;
  padding: 0 var(--sp-3);
  font-size: var(--fs-xs);
}
</style>
