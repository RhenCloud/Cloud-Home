import { onBeforeUnmount, onMounted, ref, type Ref } from "vue";

/** 每 stepMs 更新一次的当前时间，用于「N 秒前」「已持续」这类相对显示。 */
export function useNow(stepMs = 1000): Ref<number> {
  const now = ref(Date.now());
  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => {
    timer = setInterval(() => (now.value = Date.now()), stepMs);
  });
  onBeforeUnmount(() => clearInterval(timer));
  return now;
}
