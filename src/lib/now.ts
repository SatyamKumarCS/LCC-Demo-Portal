import { useSyncExternalStore } from "react";

const tick = (check: () => void) => {
  const timer = setInterval(check, 20_000);
  return () => clearInterval(timer);
};
// The time, to the minute. 0 until the page is running in the browser.
export const useNow = () => useSyncExternalStore(tick, () => Math.floor(Date.now() / 60_000) * 60_000, () => 0);

export const day = (at: string | number) => new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
// "2 hours ago", then the date after a week
export function ago(at: number, now: number) {
  const minutes = Math.floor((now - at) / 60_000);
  const say = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  if (minutes < 1) return "Just now";
  if (minutes < 60) return say(minutes, "minute");
  if (minutes < 1_440) return say(Math.floor(minutes / 60), "hour");
  return minutes < 10_080 ? say(Math.floor(minutes / 1_440), "day") : day(at);
}
