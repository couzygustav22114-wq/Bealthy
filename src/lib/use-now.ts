"use client";
/**
 * Current time as an external store, refreshed every 30 s while anything is subscribed.
 * Keeps render functions pure (no Date.now() during render) and lets lists like
 * "upcoming appointments" roll over without a reload. Server snapshot is 0.
 */
import { useSyncExternalStore } from "react";

let current = typeof window === "undefined" ? 0 : Date.now();
const subs = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(cb: () => void) {
  subs.add(cb);
  current = Date.now();
  if (!timer) {
    timer = setInterval(() => {
      current = Date.now();
      subs.forEach((f) => f());
    }, 30_000);
  }
  return () => {
    subs.delete(cb);
    if (!subs.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export function useNow() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => 0,
  );
}
