"use client";
import { isRecord, persisted, useReady } from "@/lib/persisted";
import { seedState, type Result } from "./logic";
import type { State } from "./model";

/** The concept's stand-in for the exhibition's server. Replace this file with calls to one, and the screens stay the same. */
const demo = persisted<State>("beyond-venue-demo-v1", seedState, (x) => isRecord(x) && x.version === 1 && Array.isArray(x.saved) && Array.isArray(x.sessions) && Array.isArray(x.enquiries) && isRecord(x.votes) && isRecord(x.edits));
/** Whether the exhibitor's desk is open on this device. A real portal would ask for an email and a password. */
const desk = persisted<{ open: boolean }>("beyond-venue-desk-v1", () => ({ open: false }), (x) => isRecord(x) && typeof x.open === "boolean");

export const useDemo = demo.use;
export const useDesk = () => desk.use().open;
export const setDesk = (open: boolean) => desk.write({ open });
export { useReady };
export const read = demo.read;
export const update = (change: (s: State) => State) => { const before = demo.read(), after = change(before); if (after !== before) demo.write(after); };
/** Runs a change that might be refused, and saves it only if it went through. */
export function attempt(change: (s: State) => Result): Result { const r = change(demo.read()); if (r.ok) demo.write(r.state); return r; }
export function resetDemo() { demo.clear(); desk.clear(); }
export const storageBlocked = () => demo.isBlocked() || desk.isBlocked();
