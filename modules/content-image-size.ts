/**
 * 构建时给文章里的图片补上 width / height（以及封面图尺寸），加载时页面不跳动。
 *
 * - 站内图（/xxx.webp）直接读 public/ 下的文件
 * - 外链图（如 img.rhen.cloud）只用 Range 请求取前 64KB 解析文件头，不下载整张图
 * - 结果缓存在 node_modules/.cache/content-image-size.json，重复构建不再请求
 * - 任何一张取不到都跳过，不影响构建
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { defineNuxtModule } from "nuxt/kit";
import { imageSize } from "image-size";

type Size = { width: number; height: number };
type MinimarkNode = string | [string, Record<string, unknown>, ...MinimarkNode[]];

const HEAD_BYTES = 65_535;
const TIMEOUT_MS = 8000;

export default defineNuxtModule({
  meta: { name: "content-image-size" },
  setup(_options, nuxt) {
    const cacheFile = join(nuxt.options.rootDir, "node_modules/.cache/content-image-size.json");
    const publicDir = join(nuxt.options.rootDir, "public");
    // 缓存文件损坏就当没有缓存，重新测量
    let cache: Record<string, Size | null> = {};
    try {
      if (existsSync(cacheFile)) {
        cache = JSON.parse(readFileSync(cacheFile, "utf8")) as Record<string, Size | null>;
      }
    } catch {
      cache = {};
    }
    let dirty = false;

    async function measure(src: string): Promise<Size | null> {
      if (src in cache) return cache[src] ?? null;
      let result: Size | null = null;
      try {
        let buf: Uint8Array | null = null;
        if (src.startsWith("/") && !src.startsWith("//")) {
          const file = join(publicDir, decodeURIComponent(src.split("?")[0] ?? ""));
          if (existsSync(file)) buf = readFileSync(file);
        } else if (/^https:\/\//.test(src)) {
          const res = await fetch(src, {
            headers: { Range: `bytes=0-${HEAD_BYTES}` },
            signal: AbortSignal.timeout(TIMEOUT_MS),
          });
          if (res.ok) buf = new Uint8Array(await res.arrayBuffer());
        }
        if (buf) {
          const { width, height } = imageSize(buf);
          if (width && height) result = { width, height };
        }
      } catch {
        result = null;
      }
      // 失败的不写缓存，下次构建再试
      if (result) {
        cache[src] = result;
        dirty = true;
      }
      return result;
    }

    async function walk(node: MinimarkNode): Promise<void> {
      if (!Array.isArray(node)) return;
      const [tag, props, ...children] = node;
      if (tag === "img" && typeof props.src === "string" && !props.width && !props.height) {
        const size = await measure(props.src);
        if (size) {
          props.width = size.width;
          props.height = size.height;
        }
      }
      await Promise.all(children.map(walk));
    }

    nuxt.hook("content:file:afterParse", async ({ content }) => {
      const body = (content as { body?: { type?: string; value?: MinimarkNode[] } }).body;
      if (body?.type === "minimark" && Array.isArray(body.value)) {
        await Promise.all(body.value.map(walk));
      }
      const record = content as Record<string, unknown>;
      if (typeof record.image === "string") {
        const size = await measure(record.image);
        if (size) record.imageSize = size;
      }
    });

    nuxt.hook("build:done", () => {
      if (!dirty) return;
      mkdirSync(dirname(cacheFile), { recursive: true });
      writeFileSync(cacheFile, JSON.stringify(cache, null, 2));
      dirty = false;
    });
  },
});
