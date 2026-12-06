import { onBeforeUnmount, ref, type Ref } from "vue";

export type CopyState = "idle" | "done" | "fail";

/** 写入剪贴板并在 2 秒内保留结果状态，供按钮切换图标与 role="status" 文案。 */
export function useCopy(): { state: Ref<CopyState>; copy: (text: string) => Promise<void> } {
  const state = ref<CopyState>("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      state.value = "done";
    } catch {
      state.value = "fail";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (state.value = "idle"), 2000);
  }

  onBeforeUnmount(() => clearTimeout(timer));
  return { state, copy };
}
