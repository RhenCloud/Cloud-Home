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
  nameZh: "泠云",
  title: "I'm RhenCloud.",
  avatar: "/avatar.webp", // public/avatar.webp
  banner: "/banner.webp",
  chips: [
    { label: "天津", icon: "lucide:map-pin" },
    { label: "后端 & 云原生", icon: "lucide:server" },
    { label: "NixOS", icon: "lucide:snowflake" },
    { label: "Night Owl", icon: "lucide:moon-star" },
    { label: "二次元", icon: "lucide:sparkles" },
  ],
  bio: "趁世界还未重启之前 约一次爱恋",
  email: "i@rhen.cloud",
  pgp: {
    fingerprint: "06DB8DBF9747825F865BF8CE0B9DC02010032875",
    publicKey: `-----BEGIN PGP PUBLIC KEY BLOCK-----
mDMEahyPEhYJKwYBBAHaRw8BAQdAmJyb7+tmzO72mUG85ACX6g4KOKC9ioByFFhK
80JEXYm0GFJoZW5DbG91ZCA8aUByaGVuLmNsb3VkPoiOBBMWCgA2FiEEBtuNv5dH
gl+GW/jOC53AIBADKHUFAmsEXO0CGyMECwkIBwQVCgkIBRYCAwEAAh4BAheAAAoJ
EAudwCAQAyh1jBUA/3Bo+jGpspDPn2qm8Daao+fMpjFV7V4ZmHFnd8M5YiVeAP0U
Zw77tdquQI60wn4b/FMySrA+rKOkMO6Ey0faTgL6DbgzBGqzSHoWCSsGAQQB2kcP
AQEHQAG58osQ3CN5H/HQDalJkfuK3Av400OotDlcnC6MIJnGiHgEGBYKACAWIQQG
242/l0eCX4Zb+M4LncAgEAModQUCarNIegIbIAAKCRALncAgEAModQGiAP0QyZDG
ZqJiB8VhBNPvT/3dt6BZvrOQNGlgrFuz8oI7IgD+OHRSk4lEiXLmLI6pBF0PsosU
9o7AcqXLiukmz7z6hgu4OARqslUUEgorBgEEAZdVAQUBAQdAiXFfJQm3ywAZtVG3
MvGlB0ZOC4L3O7o345Yo947yFTkDAQgHiHgEGBYKACAWIQQG242/l0eCX4Zb+M4L
ncAgEAModQUCarJVFAIbDAAKCRALncAgEAModThfAP9vGgdTL8v49TlvGmnb2v1/
eSCPfOVYjM4pgbTsp0k9oQD/Xqag27GEfA6twsN5rwaQ0c9LiLta62q+7V31K+yC
mwK4MwRqxy4qFgkrBgEEAdpHDwEBB0AvYLk5k7Q+p0Rve/HPVP+6PgLU1NfTuy3O
Sfpo2JAwO4jvBBgWCgAgFiEEBtuNv5dHgl+GW/jOC53AIBADKHUFAmrHLioCGwIA
gQkQC53AIBADKHV2IAQZFgoAHRYhBF3YG6mTcgEfv0N5d9eFJyAQAyh1BQJqxy4q
AAoJENeFJyAQAyh1/egBAJPZsUaglRrKZgmvwmwPeuRfFykjMxTzdXGc+IjEfwCO
AP9B04aGvABbPFV5KU9iwvBWf7q2tVlLs35iXHojIB2UDG6KAQCpdWZuyxJ89REV
d03f2F1Yr+/ikmNQPTl0i0snVjyivQEA4abWu5ggMF/tM1yzhI0wwJyb/Ks4xtmE
HRA9Yx82DgM=
=vW5t
-----END PGP PUBLIC KEY BLOCK-----
`,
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
  { name: "Bilibili", url: "https://space.bilibili.com/1502883335" },
  { name: "Telegram", url: "https://t.me/RhenCloud" },
  { name: "Matrix", url: "https://matrix.to/#/@RhenCloud:matrix.org" },
  { name: "Twitter", url: "https://x.com/RhenCloud_" },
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
