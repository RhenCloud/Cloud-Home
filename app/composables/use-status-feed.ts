import { computed, onBeforeUnmount, onMounted, watch, type ComputedRef, type Ref } from "vue";
import { useFetch, useState } from "#imports";

export type FeedState = "loading" | "fail" | "ready";

/** 状态页所有模块共享的「上次刷新」时间戳。 */
export const useStatusRefreshedAt = (): Ref<number | null> =>
  useState<number | null>("status:refreshed-at", () => null);

/**
 * 状态模块的数据源：只在客户端请求（数据每分钟都在变，不进 SSR / 缓存页），
 * 按 intervalSec 轮询，标签页隐藏时跳过。端点失败统一返回 null → fail 态。
 */
export function useStatusFeed<T>(
  key: string,
  url: string | (() => string),
  intervalSec: number
): {
  data: Ref<T | null>;
  state: ComputedRef<FeedState>;
  refresh: () => Promise<void>;
} {
  const { data, status, refresh } = useFetch<T | null>(url, {
    key,
    server: false,
    lazy: true,
    default: () => null,
  });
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

  return { data: data as Ref<T | null>, state, refresh: () => refresh() };
}
