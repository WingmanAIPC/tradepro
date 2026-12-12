"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { todayKey } from "./utils";

const noopSubscribe = () => () => {};

/** Today's date key (YYYY-MM-DD) on the client; null while prerendering. */
export function useToday(): string | null {
  return useSyncExternalStore(noopSubscribe, todayKey, () => null);
}

/** Current time in ms, refreshed every `interval`; null until mounted. */
export function useNow(interval = 30_000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, interval);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [interval]);
  return now;
}

/** Media query match; false while prerendering. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
