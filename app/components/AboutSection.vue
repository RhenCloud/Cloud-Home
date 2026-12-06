<script setup lang="ts">
import { computed } from "vue";
import { siteConfig } from "~/config";

const items = siteConfig.about;
const profile = siteConfig.profile;

const age = computed<number | null>(() => {
  if (!profile.birthday) return null;
  const birthDate = new Date(profile.birthday);
  const today = new Date();
  let value = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    value--;
  }
  return value;
});
</script>

<template>
  <section class="panel main-section flex flex-col">
    <h2 class="panel-title"><span>个人简介</span></h2>
    <dl class="m-0 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
      <div v-if="age !== null" class="flex gap-2">
        <dt class="text-text-muted">年龄</dt>
        <dd class="m-0">{{ age }} 岁</dd>
      </div>
      <div v-if="profile.gender" class="flex gap-2">
        <dt class="text-text-muted">性别</dt>
        <dd class="m-0">{{ profile.gender }}</dd>
      </div>
      <div v-if="profile.pronouns" class="flex gap-2">
        <dt class="text-text-muted">代词</dt>
        <dd class="m-0">{{ profile.pronouns }}</dd>
      </div>
      <div v-if="profile.location" class="flex gap-2">
        <dt class="text-text-muted">地区</dt>
        <dd class="m-0">{{ profile.location }}</dd>
      </div>
    </dl>

    <!-- 兴趣空间：原先独立的内容并入这里，不再单独成页 -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 mt-6">
      <article v-for="item in items" :key="item.title">
        <div class="flex items-center gap-2 mb-2">
          <Icon :name="item.icon" class="text-primary shrink-0" aria-hidden="true" />
          <h3 class="m-0 text-sm font-semibold">{{ item.title }}</h3>
        </div>
        <p class="text-text-secondary text-sm m-0 leading-relaxed">{{ item.desc }}</p>
      </article>
    </div>
  </section>
</template>
