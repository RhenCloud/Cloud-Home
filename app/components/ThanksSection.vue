<script setup lang="ts">
// 致谢名单沿用旧博客，排名不分先后。
const thanks = [
  { name: "Vue.js", url: "https://vuejs.org", desc: "前端框架" },
  { name: "Nuxt", url: "https://nuxt.com", desc: "全站框架" },
  { name: "Tailwind CSS", url: "https://tailwindcss.com", desc: "样式体系" },
  { name: "Nuxt Content", url: "https://content.nuxt.com", desc: "Markdown 内容管理" },
  { name: "Twikoo", url: "https://twikoo.js.org", desc: "旧博客的评论系统" },
  { name: "Fuwari", url: "https://github.com/saicaca/fuwari", desc: "博客排版灵感来源" },
  { name: "Mizuki", url: "https://github.com/matsuzaka-yuki/Mizuki", desc: "博客排版灵感来源" },
  { name: "Clarity", url: "https://github.com/L33Z22L11/blog-v3", desc: "博客排版灵感来源" },
];
</script>

<template>
  <section class="panel main-section">
    <h2 class="panel-title"><span>致谢</span></h2>
    <p class="text-sm text-text-secondary m-0 mb-4">
      这个站点的建成离不开这些项目和社区，排名不分先后。
    </p>
    <ul class="thanks-list">
      <li v-for="item in thanks" :key="item.name">
        <a :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.name }}</a>
        <span>{{ item.desc }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.thanks-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: 0.75rem 2rem;
}

.thanks-list li {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: var(--text-sm);
  align-items: baseline;
}

.thanks-list span {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}
</style>
