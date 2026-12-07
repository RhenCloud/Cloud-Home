/**
 * 进程内短期缓存：同一个 key 在 ttl 内复用结果，并发请求共享同一个 Promise。
 * 用于需要一次请求上游多次的端点（Hackatime 按天 / 按月、GitHub 贡献页），避免每次刷新都打满上游。
 * 只缓存成功结果（非 null）；存在当前 isolate 的内存里，冷启动后为空。
 */
const store = new Map<string, { at: number; value: Promise<unknown> }>();

export function memo<T>(
  key: string,
  ttlMs: number,
  fn: () => Promise<T | null>
): Promise<T | null> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as Promise<T | null>;

  const value = fn().then((result) => {
    if (result === null) store.delete(key);
    return result;
  });
  store.set(key, { at: Date.now(), value });
  value.catch(() => store.delete(key));
  return value;
}
