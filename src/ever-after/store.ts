"use client";
import { useSyncExternalStore } from "react";
import type { Context } from "./logic";
import type { Draft, Role, State } from "./model";
import { seedState } from "./seed";

/**
 * The demo's stand-in for a server. The wedding's records live in this browser only, so every visitor gets their own
 * copy to try things on. Swap this file for calls to an API and the rest of the site stays the same.
 */

function persisted<T>(key: string, fresh: () => T, valid: (x: unknown) => boolean) {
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

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;
const wedding = persisted<State>("ever-after-demo-v1", seedState, (x) => isRecord(x) && x.version === 1 && Array.isArray(x.invitations) && Array.isArray(x.events) && Array.isArray(x.log));

export type Device = { mine: string; large: boolean; opened: string[]; offline: boolean; role: Role; drafts: Record<string, { draft: Draft; seen: string | null }> };
const device = persisted<Device>("ever-after-device-v1", () => ({ mine: "", large: false, opened: [], offline: false, role: "planner", drafts: {} }), (x) => isRecord(x) && Array.isArray(x.opened) && isRecord(x.drafts) && typeof x.role === "string");

export const useWedding = wedding.use;
export const useDevice = device.use;
export const setDevice = (patch: Partial<Device>) => device.write({ ...device.read(), ...patch });
export const saveDraft = (id: string, entry: Device["drafts"][string] | null) => {
  const drafts = { ...device.read().drafts };
  if (entry) drafts[id] = entry;
  else delete drafts[id];
  setDevice({ drafts });
};

export const as = (who: string): Context => ({ now: new Date().toISOString(), who });
export const update = (change: (s: State) => State) => {
  const before = wedding.read();
  const after = change(before);
  if (after !== before) wedding.write(after);
};
/** Runs a change that might be refused, and saves it only if it went through. */
export function attempt<R extends { ok: true; state: State } | { ok: false }>(change: (s: State) => R): R {
  const result = change(wedding.read());
  if (result.ok) update(() => result.state);
  return result;
}
export const storageBlocked = () => wedding.isBlocked() || device.isBlocked();
export function resetDemo() {
  wedding.clear();
  device.clear();
}

const never = () => () => {};
/** False on the server and during the first paint, true once the visitor's own data can be read. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);

const connection = (l: () => void) => {
  addEventListener("online", l);
  addEventListener("offline", l);
  return () => { removeEventListener("online", l); removeEventListener("offline", l); };
};
export function useOnline() {
  const real = useSyncExternalStore(connection, () => navigator.onLine, () => true);
  return !useDevice().offline && real;
}
