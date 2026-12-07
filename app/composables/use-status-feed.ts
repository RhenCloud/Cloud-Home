import { computed, onBeforeUnmount, onMounted, ref, watch, type ComputedRef, type Ref } from "vue";
import { useFetch, useState } from "#imports";

export type FeedState = "loading" | "fail" | "ready";

/** 状态页所有模块共享的「上次刷新」时间戳。 */
export const useStatusRefreshedAt = (): Ref<number | null> =>
  useState<number | null>("status:refreshed-at", () => null);

/**
 * 状态模块的数据源：只在客户端请求（数据每分钟都在变，不进 SSR / 缓存页），
 * 按 intervalSec 轮询，标签页隐藏时跳过。端点失败统一返回 null → fail 态。
 *
 * url 可以是函数（如带 ?range= 的写代码模块）：key 固定不变（页头「立即刷新」按 key 找模块），
 * 所以 useFetch 不会因为 url 变化自己重新请求——这里显式 watch url 并 refresh。
 * 切换期间 switching 为 true，旧数据仍保留，组件可据此降低不透明度。
 */
export function useStatusFeed<T>(
  key: string,
  url: string | (() => string),
  intervalSec: number
): {
  data: Ref<T | null>;
  state: ComputedRef<FeedState>;
  switching: Ref<boolean>;
  refresh: () => Promise<void>;
} {
  const { data, status, refresh } = useFetch<T | null>(url, {
    key,
    server: false,
    lazy: true,
    default: () => null,
    watch: false,
  });

  const switching = ref(false);
  if (typeof url === "function") {
    watch(url, async () => {
      switching.value = true;
      try {
        await refresh();
      } finally {
        switching.value = false;
      }
    });
  }
  const refreshedAt = useStatusRefreshedAt();

  const state = computed<FeedState>(() => {
    if (data.value) return "ready";
    return status.value === "idle" || status.value === "pending" ? "loading" : "fail";
  });

  watch(status, (s) => {
    if (s === "success" && data.value) refreshedAt.value = Date.now();
  });

  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => {
    timer = setInterval(() => {
      if (!document.hidden) void refresh();
    }, intervalSec * 1000);
  });
  onBeforeUnmount(() => clearInterval(timer));

  return { data: data as Ref<T | null>, state, switching, refresh: () => refresh() };
}
