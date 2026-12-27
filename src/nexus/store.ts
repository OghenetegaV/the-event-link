"use client";
import { isRecord, persisted, useConnection, useReady } from "@/lib/persisted";
import { seedState } from "./logic";
import type { Context, Day, State } from "./model";

/** The demo's stand-in for a server. Replace this file with calls to one, and the screens stay the same. */
const summit = persisted<State>("nexus-demo-v2", seedState, (x) => isRecord(x) && x.version === 1 && Array.isArray(x.sessions) && isRecord(x.people) && Array.isArray(x.changes) && isRecord(x.waits));

/** The summit is in October 2027, so visitors choose which moment they're looking at. */
export const moments = {
  before: { name: "Three weeks before", at: "2027-09-21T10:00", day: 0 },
  day1: { name: "Day one, 10:20", at: "2027-10-12T10:20", day: 1 },
  day2: { name: "Day two, 13:20", at: "2027-10-13T13:20", day: 2 },
  after: { name: "The day after", at: "2027-10-15T09:00", day: 4 },
} as const;
export type Moment = keyof typeof moments;

export type Device = { me: string; speaker: string; company: string; saved: string[]; moment: Moment; since: number; offline: boolean; draft: Record<string, unknown> | null; flat: boolean; welcome?: string };
const device = persisted<Device>("nexus-device-v1", () => ({ me: "", speaker: "", company: "", saved: [], moment: "before", since: 0, offline: false, draft: null, flat: false }), (x) => isRecord(x) && Array.isArray(x.saved) && typeof x.moment === "string" && x.moment in moments);

export const useSummit = summit.use;
export const useDevice = device.use;
export const setDevice = (patch: Partial<Device>) => device.write({ ...device.read(), ...patch });
export { useReady };

/** The demo's current time: the chosen moment, plus however long the visitor has been looking. */
function now() {
  const { moment, since } = device.read();
  const passed = since ? Math.min(Date.now() - since, 25 * 60_000) : 0;
  return new Date(Date.parse(`${moments[moment].at}:00+01:00`) + passed).toISOString();
}
export const as = (who: string): Context => ({ now: now(), who });
export const setMoment = (moment: Moment) => setDevice({ moment, since: Date.now() });
/** Which day of the summit it is, and the time on the wall in London. */
export function useClock() {
  const { moment } = useDevice();
  const m = moments[moment];
  return { moment, day: (m.day >= 1 && m.day <= 3 ? m.day : null) as Day | null, time: m.at.slice(11), over: m.day === 4 };
}

export const update = (change: (s: State) => State) => { const before = summit.read(); const after = change(before); if (after !== before) summit.write(after); };
/** Runs a change that might be refused, and saves it only if it went through. */
export function attempt<R extends { ok: true; state: State } | { ok: false }>(change: (s: State) => R): R {
  const result = change(summit.read());
  if (result.ok) update(() => result.state);
  return result;
}
export const storageBlocked = () => summit.isBlocked() || device.isBlocked();
export function resetDemo() { summit.clear(); device.clear(); }
export function useOnline() { const real = useConnection(); return !useDevice().offline && real; }
