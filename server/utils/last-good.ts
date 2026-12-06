/**
 * 记住上游最近一次成功的结果：上游临时失败（限流、MetaBrainz 浏览器验证页等）时
 * 在 maxStaleMs 内继续返回旧数据，而不是让前端立刻进入失败态。
 * 存在当前 isolate 的内存里，冷启动后为空，属于尽力而为。
 */
const store = new Map<string, { value: unknown; at: number }>();

export function rememberLastGood<T>(key: string, fresh: T | null, maxStaleMs: number): T | null {
  const now = Date.now();
  if (fresh !== null) {
    store.set(key, { value: fresh, at: now });
    return fresh;
  }
  const hit = store.get(key);
  return hit && now - hit.at <= maxStaleMs ? (hit.value as T) : null;
}
