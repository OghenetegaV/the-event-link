"use client";
import { useSyncExternalStore } from "react";

/** A small record kept in the visitor's own browser. The concept demos use it in place of a server. */
export function persisted<T>(key: string, fresh: () => T, valid: (x: unknown) => boolean) {
  const initial = fresh();
  let value = initial;
  let raw: string | null | undefined;
  let blocked = false;
  const listeners = new Set<() => void>();
  const tell = () => listeners.forEach((l) => l());

  /** Always reads storage first, so a second tab's changes are never overwritten by an old copy. */
  function read(): T {
    if (blocked) return value;
    try {
      const now = localStorage.getItem(key);
      if (now === raw) return value;
      raw = now;
      if (now === null) return (value = initial);
      const parsed: unknown = JSON.parse(now);
      return (value = valid(parsed) ? (parsed as T) : initial);
    } catch {
      return (value = raw === undefined ? value : initial); // damaged data, or storage switched off
    }
  }
  function write(next: T) {
    value = next;
    try {
      raw = JSON.stringify(next);
      localStorage.setItem(key, raw);
      blocked = false;
    } catch {
      blocked = true; // private browsing or a full disk: carry on in memory
    }
    tell();
  }
  return {
    read,
    write,
    isBlocked: () => blocked,
    clear() {
      try { localStorage.removeItem(key); } catch {}
      raw = null;
      value = initial;
      tell();
    },
    use: () =>
      useSyncExternalStore(
        (l) => {
          const other = (e: StorageEvent) => (e.key === key || e.key === null) && l();
          listeners.add(l);
          addEventListener("storage", other);
          return () => { listeners.delete(l); removeEventListener("storage", other); };
        },
        read,
        () => initial,
      ),
  };
}

export const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;

const never = () => () => {};
/** False on the server and during the first paint, true once the visitor's own data can be read. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);

const connection = (l: () => void) => {
  addEventListener("online", l);
  addEventListener("offline", l);
  return () => { removeEventListener("online", l); removeEventListener("offline", l); };
};
export const useConnection = () => useSyncExternalStore(connection, () => navigator.onLine, () => true);
