// subset-font 不带类型声明；只声明 scripts/og-font.ts 用到的部分
declare module "subset-font" {
  type Options = {
    targetFormat?: "sfnt" | "truetype" | "woff" | "woff2";
    preserveNameIds?: number[];
    variationAxes?: Record<string, number | { min: number; max: number; default?: number }>;
  };
  export default function subsetFont(
    font: Buffer | Uint8Array,
    text: string,
    options?: Options
  ): Promise<Buffer>;
}
