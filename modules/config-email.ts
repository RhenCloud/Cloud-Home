/**
 * 构建时把 app/config 里的邮箱字符串改写成 atob("…")：站点配置会打进浏览器端 JS，
 * 不处理的话明文邮箱就躺在 _nuxt/*.js 里，扫 JS 的采集脚本照样能抓到。
 *
 * 配置文件里照常写 "i@rhen.cloud" / "mailto:i@rhen.cloud"，只有产物变了；
 * 运行时 atob 还原，行为不变（浏览器、Node、Cloudflare Workers 都有 atob）。
 * 只处理双引号字符串里的邮箱（Prettier 统一用双引号），模板字符串不动。
 */
import { addVitePlugin, defineNuxtModule } from "nuxt/kit";

const EMAIL = "[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}";
/** 双引号字符串里的第一个邮箱：前缀、邮箱、后缀 */
const IN_STRING = new RegExp(`"([^"\\n]*?)(${EMAIL})([^"\\n]*)"`, "g");
const CONFIG_FILE = /[\\/]app[\\/]config[\\/][^\\/]+\.ts$/;

export default defineNuxtModule({
  meta: { name: "config-email" },
  setup() {
    addVitePlugin({
      name: "config-email",
      enforce: "pre",
      transform(code, id) {
        if (!CONFIG_FILE.test(id.split("?")[0] ?? "")) return;
        let out = code;
        // 一个字符串里可能有多个邮箱：反复替换到没有为止
        for (let prev = ""; prev !== out;) {
          prev = out;
          out = out.replace(
            IN_STRING,
            (_m, before: string, address: string, after: string) =>
              `"${before}"+atob("${btoa(address)}")+"${after}"`
          );
        }
        return out === code ? undefined : { code: out, map: null };
      },
    });
  },
});
