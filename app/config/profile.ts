import type {
  AboutItem,
  GithubConfig,
  LocaleConfig,
  MinecraftConfig,
  ProfileConfig,
  SkillGroup,
  SocialLink,
  ThanksEntry,
} from "~/types/site";

export const profile = {
  name: "RhenCloud",
  title: "I'm RhenCloud.",
  avatar: "/avatar-1.webp", // public/avatar.webp
  banner: "/banner.webp",
  chips: [
    { label: "天津", icon: "lucide:map-pin" },
    { label: "后端 & 云原生", icon: "lucide:server" },
    { label: "NixOS", icon: "lucide:snowflake" },
    { label: "Night Owl", icon: "lucide:moon-star", accent: true },
    { label: "二次元", icon: "lucide:sparkles" },
  ],
  bio: "趁世界还未重启之前 约一次爱恋",
  email: "i@rhen.cloud",
  pgp: {
    fingerprint: "4A0D0DE4379AEB4562ED5EC0A574A617378C4E0B",
    publicKey: `-----BEGIN PGP PUBLIC KEY BLOCK-----

mDMEaaqxVRYJKwYBBAHaRw8BAQdAGfMGv3ZrFvyC3aB69rrCe7hj19VXqfn+fxQ4
R1xxsK+0GFJoZW5DbG91ZCA8aUByaGVuLmNsb3VkPoiyBBMWCgBaGxSAAAAAAAQA
Dm1hbnUyLDIuNSsxLjExLDIsMQIbAwULCQgHAgIiAgYVCgkICwIEFgIDAQIeBwIX
gBYhBEoNDeQ3mutFYu1ewKV0phc3jE4LBQJpuBlSAhkBAAoJEKV0phc3jE4L3cYB
AOVr0OASfXF7fv7hE9u82CYtCB3o70bc+hF0cvqdHn+RAQCfEgw5iQo0GA2BfhPK
U1VKL71dm/QxGJ12n9Q2SsWwDrQgUmhlbkNsb3VkIDxyaGVuY2xvdWRAc2lpd2F5
Lm9yZz6IrwQTFgoAVxYhBEoNDeQ3mutFYu1ewKV0phc3jE4LBQJpuBjzGxSAAAAA
AAQADm1hbnUyLDIuNSsxLjExLDIsMQIbAwULCQgHAgIiAgYVCgkICwIEFgIDAQIe
BwIXgAAKCRCldKYXN4xOC+OtAP9UIlQwEBDKeOVvBTknykmrN2XfPH+9BBd5YUC+
l44rAQEAmjzieQWLCwz8D9Ythya+6rRE0eXa6Kd0cL8Stwe9wwq4MwRpqrFVFgkr
BgEEAdpHDwEBB0D7rYWSdRC5vUBQw1FgX83X0WZOSRPYhzi1o1PkEE0GxIiUBBgW
CgA8FiEESg0N5Dea60Vi7V7ApXSmFzeMTgsFAmmqsVUbFIAAAAAABAAObWFudTIs
Mi41KzEuMTEsMiwxAhsgAAoJEKV0phc3jE4LKp4BAIsaNWogAP0TxrRseS3zk+BE
/K5sdmIt4nJNYVC91keVAQC2PFhdfbVRIbisJ7k6atOPrjKSeUMKHhYbQWky0ptB
C7g4BGmqsVUSCisGAQQBl1UBBQEBB0CQAYihK+4Qeq0jMXhko5JFhztIcGM3muKb
tjY4KCPQYgMBCAeIlAQYFgoAPBYhBEoNDeQ3mutFYu1ewKV0phc3jE4LBQJpqrFV
GxSAAAAAAAQADm1hbnUyLDIuNSsxLjExLDIsMQIbDAAKCRCldKYXN4xOC1QLAQCx
e7ogTB50YVDIMF7A8iQMm9Kn29vjsLftSBsTDzUB4gD+NeGyST5c81RIbNf0eWUk
En5WfP0rfILKDkvm8jD0/AU=
=7KnD
-----END PGP PUBLIC KEY BLOCK-----`,
    keyUrl: "/rhencloud.asc",
  },
  birthday: "2010-03-28",
  // gender: "女",
  pronouns: "她",
  location: "中国 · 天津",
} satisfies ProfileConfig;

export const socialLinks = [
  { name: "GitHub", url: "https://github.com/RhenCloud" },
  { name: "Email", url: "mailto:i@rhen.cloud" },
  { name: "Matrix", url: "https://matrix.to/#/@RhenCloud:matrix.org" },
  { name: "Bilibili", url: "https://space.bilibili.com/1502883335" },
  { name: "Blog", url: "https://blog.rhen.cloud" },
  { name: "Telegram", url: "https://t.me/RhenCloud" },
  // { name: "Twitter", url: "https://x.com/RhenCloud75" },
] satisfies SocialLink[];

export const about = [
  // { title: "Pro-LGBT", desc: "我相信性别多样性是人们应有的自由和权利。", icon: "🧠" },
  { title: "Night Owl", desc: "灵感通常在深夜降临。", icon: "lucide:moon-star" },
  { title: "Developer", desc: "专注后端 / 云原生，热爱自动化与高可用。", icon: "lucide:code-xml" },
  { title: "Anime Fan", desc: "二次元爱好者，享受故事与想象力。", icon: "lucide:clapperboard" },
  { title: "Just For Fun", desc: "我喜欢尝试新鲜事物，折腾小众技术", icon: "lucide:rocket" },
] satisfies AboutItem[];

const si = (name: string, slug: string): { name: string; icon: string } => ({
  name,
  icon: `simple-icons:${slug}`,
});

export const skills = [
  {
    title: "前端",
    items: [
      si("HTML", "html5"),
      si("CSS", "css3"),
      si("JavaScript", "javascript"),
      si("TypeScript", "typescript"),
      si("Vue", "vuedotjs"),
    ],
  },
  {
    title: "后端 / 云",
    items: [
      si("C++", "cplusplus"),
      si("Java", "openjdk"),
      si("Python", "python"),
      si("Node.js", "nodedotjs"),
      si("MySQL", "mysql"),
      si("Docker", "docker"),
      si("Cloudflare", "cloudflare"),
      si("Vercel", "vercel"),
    ],
  },
  {
    title: "工具",
    items: [
      si("Git", "git"),
      si("GitHub", "github"),
      si("VS Code", "visualstudiocode"),
      si("Markdown", "markdown"),
      si("Photoshop", "adobephotoshop"),
      si("Premiere", "adobepremierepro"),
      si("After Effects", "adobeaftereffects"),
      si("Audition", "adobeaudition"),
    ],
  },
  {
    title: "操作系统",
    items: [
      si("NixOS", "nixos"),
      si("Arch Linux", "archlinux"),
      si("Linux", "linux"),
      si("Windows", "windows"),
    ],
  },
] satisfies SkillGroup[];

/** 致谢名单沿用旧博客，排名不分先后。 */
export const thanks = [
  { name: "Vue.js", url: "https://vuejs.org", desc: "前端框架" },
  { name: "Nuxt", url: "https://nuxt.com", desc: "全站框架" },
  { name: "Tailwind CSS", url: "https://tailwindcss.com", desc: "样式体系" },
  { name: "Nuxt Content", url: "https://content.nuxt.com", desc: "Markdown 内容管理" },
  { name: "Twikoo", url: "https://twikoo.js.org", desc: "旧博客的评论系统" },
  { name: "Fuwari", url: "https://github.com/saicaca/fuwari", desc: "博客排版灵感来源" },
  { name: "Mizuki", url: "https://github.com/matsuzaka-yuki/Mizuki", desc: "博客排版灵感来源" },
  { name: "Clarity", url: "https://github.com/L33Z22L11/blog-v3", desc: "博客排版灵感来源" },
] satisfies ThanksEntry[];

export const github = {
  username: "RhenCloud",
} satisfies GithubConfig;

/** 首页时钟与天气：天津 */
export const locale = {
  city: "天津",
  timeZone: "Asia/Shanghai",
  latitude: 39.13,
  longitude: 117.2,
} satisfies LocaleConfig;

export const minecraft = {
  username: "RhenCloud",
} satisfies MinecraftConfig;
