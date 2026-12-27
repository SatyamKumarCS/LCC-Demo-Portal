import { useSyncExternalStore } from "react";
import type { Portal, PortalResult } from "@/lib/portal-types";

// The student's record from the server, fetched once and shared by every page that shows it
type State = { portal: Portal | null; error: string };
const EMPTY: State = { portal: null, error: "" };
const OFFLINE = "We couldn’t load your milestones and events. Check your internet and try again.";
const listeners = new Set<() => void>();
let state = EMPTY;
let loading = false;

const set = (next: State) => {
  state = next;
  listeners.forEach((notify) => notify());
};

export async function loadPortal() {
  if (loading) return;
  loading = true;
  if (state.error) set(EMPTY);
  try {
    const result: PortalResult = await (await fetch("/api/students/portal")).json();
    set("portal" in result ? { portal: result.portal, error: "" } : { portal: null, error: result.error });
  } catch {
    set({ portal: null, error: OFFLINE });
  }
  loading = false;
}

// Sends a change and shows what the server says is true after it. Returns what went wrong, if anything.
export async function change(send: () => Promise<PortalResult>) {
  try {
    const result = await send();
    if ("error" in result) return result.error;
    set({ portal: result.portal, error: "" });
    return "";
  } catch {
    return "Not saved. Check your internet and try again.";
  }
}
export const forgetPortal = () => set(EMPTY);

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  if (!state.portal && !state.error) loadPortal();
  return () => { listeners.delete(notify); };
};
export const usePortal = () => useSyncExternalStore(subscribe, () => state, () => EMPTY);
