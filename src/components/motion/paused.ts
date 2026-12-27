import { useSyncExternalStore } from "react";

// Whether the visitor has paused looping motion. Kept for the visit, and mirrored on <html> for CSS.
const listeners = new Set<() => void>();
let paused = false;

export const isPaused = () => paused;
export function setPaused(next: boolean) {
  paused = next;
  document.documentElement.dataset.motion = next ? "paused" : "on";
  listeners.forEach((l) => l());
}
export function onPausedChange(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const usePaused = () => useSyncExternalStore(onPausedChange, isPaused, () => false);
