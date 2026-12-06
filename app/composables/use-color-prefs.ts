import { onMounted, ref, type Ref } from "vue";

export type ThemeName = "light" | "dark";
export type PaletteName = "sky" | "sakura";

const theme = ref<ThemeName>("light");
const palette = ref<PaletteName>("sky");

const persist = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 隐私模式等场景下静默降级，仅本次会话生效
  }
};

export type UseColorPrefs = {
  theme: Ref<ThemeName>;
  palette: Ref<PaletteName>;
  toggleTheme: () => void;
  togglePalette: () => void;
};

/**
 * 亮暗 × 配色模式偏好（DESIGN §1.1）。
 * 首帧的 data-theme / data-palette 由 nuxt.config 中的内联脚本写入（无闪烁），
 * 这里挂载后从 <html> 读回实际状态；SSR 与首次 hydration 统一按亮色 + sky 渲染图标。
 */
export function useColorPrefs(): UseColorPrefs {
  onMounted(() => {
    const d = document.documentElement.dataset;
    theme.value = d["theme"] === "dark" ? "dark" : "light";
    palette.value = d["palette"] === "sakura" ? "sakura" : "sky";
  });

  const toggleTheme = (): void => {
    theme.value = theme.value === "dark" ? "light" : "dark";
    document.documentElement.dataset["theme"] = theme.value;
    persist("theme", theme.value);
  };

  const togglePalette = (): void => {
    palette.value = palette.value === "sakura" ? "sky" : "sakura";
    document.documentElement.dataset["palette"] = palette.value;
    persist("palette", palette.value);
  };

  return { theme, palette, toggleTheme, togglePalette };
}
