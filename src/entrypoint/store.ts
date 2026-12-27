"use client";
import { useEffect } from "react";
import { isRecord, persisted, useConnection, useReady } from "@/lib/persisted";
import { END, advance, isOffline, seedState } from "./logic";
import { doors, type DoorId, type State } from "./model";

/** The demo's stand-in for the organizer's server. Replace this file with calls to one, and the screens stay the same. */
const demo = persisted<State>("entrypoint-demo-v1", seedState, (x) => isRecord(x) && x.version === 1 && typeof x.clock === "number" && Array.isArray(x.entries) && isRecord(x.queues) && isRecord(x.blocked) && Array.isArray(x.reviews));

export type Device = { door: DoorId; supervisor: boolean; sound: boolean; paused: boolean };
const device = persisted<Device>("entrypoint-device-v1", () => ({ door: "main-a", supervisor: false, sound: false, paused: false }), (x) => isRecord(x) && typeof x.door === "string" && x.door in doors);

export const useDemo = demo.use;
export const useDevice = device.use;
export const setDevice = (patch: Partial<Device>) => device.write({ ...device.read(), ...patch });
export { useReady };
export const read = demo.read;
export const update = (change: (s: State) => State) => { const before = demo.read(), after = change(before); if (after !== before) demo.write(after); };
/** Runs a change that might be refused, and saves it only if it went through. */
export function attempt<R extends { ok: true; state: State } | { ok: false }>(change: (s: State) => R): R {
  const result = change(demo.read());
  if (result.ok) demo.write(result.state);
  return result;
}
export function resetDemo() { demo.clear(); device.clear(); }
export const storageBlocked = () => demo.isBlocked() || device.isBlocked();
/** A door is offline if the venue's signal dropped, or this device really has no connection. */
export function useDoorOnline(door: DoorId) { const real = useConnection(); return !isOffline(useDemo(), door) && real; }
export const supervisorName = "Ngozi Eze, supervisor";
export const teamName = (door: DoorId) => `Door team, ${doors[door].name.replace("Main entrance, d", "D")}`;
/** The PIN a supervisor types. A real system would sign each supervisor in by name. */
export const PIN = "2580";

/** The evening moves on by itself while a screen is open: five seconds of it for every second watched. Only one tab drives it. */
export function useEvening() {
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible" || device.read().paused || demo.read().clock >= END) return;
      const last = Number(localStorage.getItem("entrypoint-tick") ?? 0), now = Date.now();
      if (now - last < 1300) return;
      try { localStorage.setItem("entrypoint-tick", String(now)); } catch {}
      update((s) => advance(s, 0.125));
    };
    const t = setInterval(tick, 1500);
    return () => clearInterval(t);
  }, []);
}
