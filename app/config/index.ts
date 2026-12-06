import type { SiteConfig } from "~/types/site";
import { assertSiteConfig } from "./schema";
import { about, github, profile, skills, socialLinks } from "./profile";
import { friends, projects, sites } from "./content";
import { nav } from "./nav";
import { comments, footer, header, music, siteMeta, umami, wakapi } from "./site.config";

export const siteConfig = {
  nav,
  profile,
  socialLinks,
  about,
  skills,
  github,
  siteMeta,
  music,
  umami,
  wakapi,
  comments,
  header,
  footer,
  sites,
  projects,
  friends,
} satisfies SiteConfig;

assertSiteConfig(siteConfig);

export { about, github, profile, skills, socialLinks } from "./profile";
export { friends, projects, sites } from "./content";
export { nav } from "./nav";
export { comments, footer, header, music, siteMeta, umami, wakapi } from "./site.config";
export type * from "~/types/site";

export default siteConfig;
