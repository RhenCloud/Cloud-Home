import type { FriendApplyConfig, FriendEntry, ProjectEntry, SiteEntry } from "~/types/site";

/**
 * 友链申请方式（friends 页「申请友链」按钮）。
 * - form：弹窗表单，服务端 SMTP 发信（需 SMTP_* 环境变量）
 * - discord：弹窗表单，经服务端代理 POST 到 Discord webhook（需 DISCORD_WEBHOOK_URL 环境变量）
 * - email：禁用表单，显示站长邮箱（防采集写法），由申请者自行发邮件
 */
export const friendApply = {
  mode: "discord",
} satisfies FriendApplyConfig;

export const sites = [
  {
    name: "个人主页 & 博客",
    desc: "就是这里：主页、分享与记录",
    url: "https://rhen.cloud",
  },
  {
    name: "来视奸我",
    desc: "使用Sleepy项目搭建的视奸网站",
    url: "https://sleepy.rhen.cloud",
  },
  {
    name: "网站监控",
    desc: "网站运行状态监控",
    url: "https://status.rhen.cloud",
  },
  {
    name: "我很可爱，请给我钱",
    desc: "我的捐赠页面",
    url: "https://pay.rhen.cloud",
  },
] satisfies SiteEntry[];

export const projects = [
  {
    name: "ILP",
    url: "https://github.com/RhenCloud/ILP",
    desc: "跨平台、多网站、模块化的小说下载器",
  },
  {
    name: "ILP-C++",
    url: "https://github.com/RhenCloud/ILP-Cpp",
    desc: "跨平台、多网站、模块化的小说下载器",
  },
  {
    name: "Cloud-Home",
    url: "https://github.com/RhenCloud/Cloud-Home",
    desc: "个人主页模板",
  },
  {
    name: "Cloud-Blog",
    url: "https://github.com/RhenCloud/Cloud-Blog",
    desc: "个人博客模板",
  },
  {
    name: "SleepyXposed",
    url: "https://github.com/ReCloudStudio/SleepyXposed",
    desc: "基于Xposed的Sleepy客户端",
  },
  {
    name: "WebHooker",
    url: "https://github.com/ReCloudStudio/WebHooker",
    desc: "GitHub -> Discord Webhook 转发器",
  },
] satisfies ProjectEntry[];

export const friends = [
  {
    name: "夜桜侵雪の主页✨",
    desc: "我永远喜欢哈次捏米库！！！",
    url: "https://sakurasnow.cn",
    avatar: "https://cdn.jsdelivr.net/gh/XFJ-YYQF/Picture@main/img/home192.webp",
  },
  {
    name: "wuxian",
    desc: "wuxian's web",
    url: "https://www.alxian.cn",
    avatar: "https://www.alxian.cn/_next/image?url=%2Fimages%2Favatar.jpg&w=256&q=75",
  },
  {
    name: "鈴奈咲桜のBlog",
    desc: "一个普普通通的Blog",
    url: "https://blog.sakura.ink",
    avatar: "https://q2.qlogo.cn/headimg_dl?dst_uin=2731443459&spec=5",
  },
  {
    name: "雾小蒜の小窝",
    desc: "共寻繁星，逐光前行！",
    url: "https://ciallovo.top",
    avatar: "https://ciallovo.top/assets/pic/icon.webp",
  },
  {
    name: "香草的日记",
    desc: "与你的日常，便是奇迹！分享技术与日常。",
    url: "https://www.xcnahida.cn",
    avatar: "https://q1.qlogo.cn/g?b=qq&nk=3051979160&s=640",
  },
  {
    name: "Nekro’s SEKAI",
    desc: "自留地 / 日常记录 / 经验分享",
    url: "https://www.nekro.top/",
    avatar: "https://avatars.githubusercontent.com/u/90670998?v=4",
  },
  {
    name: "Bbzv🍥🏳️‍⚧️",
    desc: "生如夏花之绚烂，死如秋叶之静美",
    url: "https://bbzv.de5.net/",
    avatar: "https://bu.dusays.com/2026/11/10/6af29ce656fd9.png",
  },
  {
    name: "IrisDream",
    desc: "Mi estas ĉar vi estas.",
    url: "https://iris-dream.top/",
    avatar: "https://iris-dream.top/img/avatar.png",
  },
  {
    name: "柠凉的小站",
    desc: "柠凉的个人简介与记录生活",
    url: "https://8526.nl",
    avatar: "https://8526.nl/avatar.png",
  },
  {
    name: "wyf9's Blog",
    url: "https://wyf9.top",
    desc: "什么都有的个人 blog?",
    avatar: "https://wyf9.top/favicon.png",
  },
  {
    name: "Kuriyona's Space",
    url: "https://kuriyona.com",
    desc: "一个可爱的女孩子，18 岁中国准大学生，宅，亚二次元，MtF 和兴趣使然的开发者",
    avatar: "https://r2.kuriyona.com/img/avatar/Avatar_256.png",
  },
  {
    name: "Kananosa Paper",
    url: "https://kananosa.com/",
    desc: "Kananosa Paper",
    avatar: "https://avatars.githubusercontent.com/u/195466120?v=4",
  },
  {
    name: "advan10‘s Home",
    url: "https://advan10.com",
    desc: "Be a Fish.",
    avatar:
      "https://gravatar.com/avatar/3d34dc7afd39c991fc3404f149c95544e8081175bf61747af1017a40e9929c93?s=512",
  },
] satisfies FriendEntry[];
