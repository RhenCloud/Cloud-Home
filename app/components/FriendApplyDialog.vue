<script setup lang="ts">
import { reactive, ref, useTemplateRef } from "vue";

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

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const form = reactive<FriendForm>(empty());
const phase = ref<"edit" | "sending" | "done" | "fail">("edit");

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
    await $fetch("/api/send-mail", { method: "POST", body: { ...form } });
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

        <div v-if="phase === 'done'" class="empty">
          <Icon name="lucide:mail-check" class="icon" />
          <p>申请已发出。审核通过后会邮件通知你。</p>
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

          <!-- 蜜罐：移出屏幕而非 display:none，机器人仍会填写 -->
          <input
            v-model="form.website"
            class="honeypot"
            type="text"
            name="website"
            tabindex="-1"
            autocomplete="off"
            aria-hidden="true"
          />

          <div class="dialog-actions span-2">
            <p class="help" :class="{ 'is-error': phase === 'fail' }" role="status">
              {{ phase === "fail" ? "发送失败，稍后再试或直接发邮件给我。" : "" }}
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
