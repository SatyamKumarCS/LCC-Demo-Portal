import { useSyncExternalStore } from "react";

// A value kept in this browser and shared by every component that uses it.
// `before` reads data saved by an older version of the site, for when there is nothing under `key` yet.
export function createSaved<T>(key: string, empty: T, before?: () => T | null) {
  const listeners = new Set<() => void>();
  let cached: { value: T } | null = null;

  const read = () => {
    if (!cached) {
      let value = empty;
      try {
        const text = localStorage.getItem(key);
        value = text ? (JSON.parse(text) as T) : before?.() ?? empty;
      } catch {
        // Storage is blocked or holds something unreadable, so start empty.
      }
      cached = { value };
    }
    return cached.value;
  };
  const write = (value: T) => {
    cached = { value };
    // Storage can be blocked. The value then lasts until the page is reloaded.
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    listeners.forEach((notify) => notify());
  };
  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    return () => { listeners.delete(notify); };
  };
  return { read, write, clear: () => write(empty), use: () => useSyncExternalStore(subscribe, read, () => empty) };
}
