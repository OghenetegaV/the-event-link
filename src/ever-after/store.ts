"use client";
import { isRecord, persisted, useConnection, useReady } from "@/lib/persisted";
import type { Context } from "./logic";
import type { Draft, Role, State } from "./model";
import { seedState } from "./seed";

/**
 * The demo's stand-in for a server. The wedding's records live in this browser only, so every visitor gets their own
 * copy to try things on. Swap this file for calls to an API and the rest of the site stays the same.
 */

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
export { useReady };
export const storageBlocked = () => wedding.isBlocked() || device.isBlocked();
export function resetDemo() {
  wedding.clear();
  device.clear();
}

export function useOnline() {
  const real = useConnection();
  return !useDevice().offline && real;
}
