import type { SiteConfig } from "~/types/site";
import { assertSiteConfig } from "./schema";
import { about, github, locale, minecraft, profile, skills, socialLinks, thanks } from "./profile";
import { friends, projects, sites } from "./content";
import { nav } from "./nav";
import { gallery } from "./gallery";
import { sponsor } from "./sponsor";
import { status } from "./status";
import { comments, footer, header, music, siteMeta, umami } from "./site.config";

export const siteConfig = {
  nav,
  profile,
  socialLinks,
  about,
  skills,
  thanks,
  github,
  minecraft,
  locale,
  siteMeta,
  music,
  umami,
  comments,
  header,
  footer,
  sites,
  projects,
  friends,
  status,
  sponsor,
  gallery,
} satisfies SiteConfig;

assertSiteConfig(siteConfig);

export { about, github, locale, minecraft, profile, skills, socialLinks, thanks } from "./profile";
export { friends, projects, sites } from "./content";
export { nav } from "./nav";
export { gallery } from "./gallery";
export { sponsor } from "./sponsor";
export { status } from "./status";
export { comments, footer, header, music, siteMeta, umami } from "./site.config";
export type * from "~/types/site";

export default siteConfig;
