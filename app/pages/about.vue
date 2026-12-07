<template>
  <PageColumns aside-label="联系方式">
    <header class="page-head">
      <div>
        <h1>关于</h1>
        <p>{{ profile.bio }}</p>
      </div>
    </header>

    <section class="region card about-intro" aria-label="自我介绍">
      <dl class="facts">
        <div v-for="f in facts" :key="f.label">
          <dt>{{ f.label }}</dt>
          <dd>
            <EmailLink v-if="f.email" :email="f.email" />
            <template v-else>{{ f.value }}</template>
          </dd>
        </div>
      </dl>
      <ContentRenderer v-if="intro" :value="intro" class="prose" />
    </section>

    <section class="region" aria-labelledby="about-interests">
      <div class="section-title"><h2 id="about-interests">兴趣</h2></div>
      <ul class="interests">
        <li v-for="item in about" :key="item.title" class="card">
          <span class="tile"><Icon :name="item.icon" aria-hidden="true" /></span>
          <div>
            <h3 class="card-title">{{ item.title }}</h3>
            <p class="item-desc">{{ item.desc }}</p>
          </div>
        </li>
      </ul>
    </section>

    <section class="region" aria-labelledby="about-skills">
      <div class="section-title"><h2 id="about-skills">技术栈</h2></div>
      <div class="card skills">
        <div v-for="group in skills" :key="group.title" class="skill-row">
          <h3>{{ group.title }}</h3>
          <ul class="chips">
            <li v-for="s in group.items" :key="s.name" class="chip">
              <Icon :name="s.icon" class="icon" aria-hidden="true" />{{ s.name }}
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="region" aria-labelledby="about-thanks">
      <div class="section-title"><h2 id="about-thanks">致谢</h2></div>
      <p class="muted thanks-note">这个站点的建成离不开这些项目和社区，排名不分先后。</p>
      <div class="card-grid thanks">
        <ItemCard v-for="t in thanks" :key="t.url" :href="t.url" :title="t.name" :desc="t.desc" />
      </div>
    </section>

    <template #aside>
      <MinecraftCard />
      <SocialCard />
      <PgpCard />
    </template>
  </PageColumns>
</template>

<script setup lang="ts">
import { definePageMeta, queryCollection, useAsyncData } from "#imports";
import { usePageSeo } from "~/composables/use-page-seo";
import EmailLink from "~/components/EmailLink.vue";
import ItemCard from "~/components/ItemCard.vue";
import MinecraftCard from "~/components/MinecraftCard.vue";
import PgpCard from "~/components/PgpCard.vue";
import SocialCard from "~/components/SocialCard.vue";
import { siteConfig } from "~/config";

definePageMeta({ layout: "aside" });
usePageSeo({
  title: "关于",
  description: `关于${siteConfig.profile.nameZh}（${siteConfig.profile.name}）：${siteConfig.profile.bio}`,
});

const { profile, about, skills, thanks } = siteConfig;

const { data: intro } = await useAsyncData("about-intro", () => queryCollection("about").first());

/** 按生日算周岁，未到当年生日减一。 */
function ageOf(birthday: string): number {
  const b = new Date(birthday);
  const now = new Date();
  const passed =
    now.getMonth() > b.getMonth() ||
    (now.getMonth() === b.getMonth() && now.getDate() >= b.getDate());
  return now.getFullYear() - b.getFullYear() - (passed ? 0 : 1);
}

// 邮箱不直接写进页面：用 EmailLink 显示成 i [at] rhen.cloud，点击经 /api/b64email 跳转
const facts: { label: string; value?: string; email?: string }[] = [
  { label: "名字", value: `${profile.nameZh} / ${profile.name}` },
  { label: "年龄", value: `${ageOf(profile.birthday)} 岁` },
  { label: "代词", value: profile.pronouns },
  { label: "地区", value: profile.location },
  { label: "邮箱", email: profile.email },
].filter((f) => f.value || f.email);
</script>

<style scoped>
.about-intro {
  display: grid;
  gap: var(--sp-5);
}

.facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2) var(--sp-6);
  padding-bottom: var(--sp-4);
  border-bottom: 1px dashed var(--line);
  font-size: var(--fs-sm);
}

.facts div {
  display: flex;
  gap: var(--sp-2);
}

.facts dt {
  color: var(--text-3);
}

/* 邮箱（EmailLink 根元素，带父组件的 scoped 标记） */
.facts a {
  color: var(--primary);
}

.facts a:hover {
  text-decoration: underline;
}

.interests {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-3);
}

.interests li {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  gap: var(--sp-3);
  align-items: start;
  padding: var(--sp-4);
}

.interests .tile {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 20px;
}

.interests .card-title {
  font-size: var(--fs-base);
}

.skills {
  display: grid;
  gap: var(--sp-4);
}

.skill-row {
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr);
  gap: var(--sp-3);
  align-items: baseline;
}

.skill-row + .skill-row {
  padding-top: var(--sp-4);
  border-top: 1px dashed var(--line);
}

.skill-row h3 {
  font-size: var(--fs-sm);
  font-weight: 700;
  color: var(--text-2);
}

.thanks-note {
  margin-bottom: var(--sp-3);
  font-size: var(--fs-sm);
}

/* 致谢是小卡：比默认网格更密 */
.thanks {
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--sp-3);
}

.thanks :deep(.item-card) {
  padding: var(--sp-3) var(--sp-4);
}

@media (max-width: 599px) {
  .interests {
    grid-template-columns: minmax(0, 1fr);
  }

  .skill-row {
    grid-template-columns: minmax(0, 1fr);
  }

  .thanks {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
