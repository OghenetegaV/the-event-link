"use client";
import { isRecord, persisted, useReady } from "@/lib/persisted";
import { seedState, type Result } from "./logic";
import { roles, type Role, type State } from "./model";

/** The demo's stand-in for Atlas's server. Replace this file with calls to one, and the screens stay the same. */
const demo = persisted<State>("control-room-demo-v1", seedState, (x) => isRecord(x) && x.version === 1 && Array.isArray(x.tasks) && Array.isArray(x.sessions) && Array.isArray(x.expenses) && isRecord(x.later) && isRecord(x.taken));
/** Who is signed in on this device. A real system would ask for a name and password. */
const seat = persisted<{ role: Role }>("control-room-seat-v1", () => ({ role: "director" }), (x) => isRecord(x) && typeof x.role === "string" && x.role in roles);

export const useDemo = demo.use;
export const useRole = () => seat.use().role;
export const setRole = (role: Role) => seat.write({ role });
export { useReady };
export const read = demo.read;
export const update = (change: (s: State) => State) => { const before = demo.read(), after = change(before); if (after !== before) demo.write(after); };
/** Runs a change that might be refused, and saves it only if it went through. */
export function attempt(change: (s: State) => Result): Result { const r = change(demo.read()); if (r.ok) demo.write(r.state); return r; }
export function resetDemo() { demo.clear(); }
export const storageBlocked = () => demo.isBlocked() || seat.isBlocked();
