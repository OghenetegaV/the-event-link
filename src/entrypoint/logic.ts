import { guests as invited, pretty, sample, seal } from "./guests.ts";
import { categories, clockText, doorIds, doors, may, zones, type Audit, type DoorId, type Entry, type Guest, type How, type Outcome, type Review, type State, type Verdict, type Zone } from "./model.ts";

/** Every rule the doors follow. Nothing here touches the screen or the browser, so it can be tested and later moved to a server unchanged. */

export const START = 66; // the demo opens at 19:06, an hour into arrivals
export const END = 150;
/** Door C loses its signal for ten minutes. Nobody chose this; venues do it. */
export const outage = { door: "main-c" as DoorId, from: 72, to: 82 };

export const seedState = (): State => ({ version: 1, clock: START, entries: [], queues: {}, cuts: {}, undone: {}, blocked: {}, added: [], reviews: [], decided: {}, audit: [] });

const byId = new Map(invited.map((g) => [g.id, g]));
const byCode = new Map(invited.map((g) => [g.code, g]));
export const guestOf = (s: State, id: string) => byId.get(id) ?? s.added.find((g) => g.id === id);
export const everyone = (s: State) => (s.added.length ? [...invited, ...s.added] : invited);

/** Reads a scanned QR code, a pasted link or a typed code. */
export function parse(text: string): { code: string; sig?: string } | null {
  const t = text.trim().toUpperCase();
  const full = t.match(/EP27[.\/]([A-Z0-9]{8})[.\/]([A-Z0-9]{4})/);
  if (full) return { code: full[1], sig: full[2] };
  const bare = t.replace(/[\s-]/g, "");
  return /^[A-Z0-9]{8}$/.test(bare) ? { code: bare } : null;
}

const dropped = (s: State, door: DoorId) => s.cuts[door] !== undefined || (door === outage.door && s.clock >= outage.from && s.clock < outage.to);
export const isOffline = dropped;
const cutAt = (s: State, door: DoorId) => Math.min(s.cuts[door] ?? Infinity, door === outage.door && s.clock >= outage.from && s.clock < outage.to ? outage.from : Infinity);

/** What the evening does by itself: the other doors' teams checking in the guests who turn up. */
function crowd(s: State, upTo = s.clock): Entry[] {
  const out: Entry[] = [], mine = new Map<string, number>();
  for (const e of s.entries) if (!e.clash && !e.id.startsWith("c-")) { const k = e.guest + e.zone; mine.set(k, Math.min(mine.get(k) ?? Infinity, e.at)); }
  const add = (g: Guest, zone: Zone, door: DoorId, at: number) => {
    if (at > upTo || (mine.get(g.id + zone) ?? Infinity) < at) return false;
    out.push({ id: `c-${g.id}-${zone}`, guest: g.id, zone, door, at, by: "Door team", how: "scan", offline: door === outage.door && at >= outage.from && at < outage.to ? true : undefined });
    return true;
  };
  for (const g of invited) {
    const p = g.plan;
    if (!p || p.at > upTo) continue;
    if ((s.blocked[g.id]?.at ?? Infinity) < p.at) continue;
    const here = add(g, "main", p.door, p.at) || mine.has(g.id + "main");
    if (!here) continue;
    if (p.vip) add(g, "vip", "vip-1", p.vip);
    if (p.hall && p.hall >= zones.hall.opens) add(g, "hall", "hall-1", p.hall);
  }
  if (sample.shared.plan && upTo >= 77.2) out.push({ id: "c-second-use", guest: sample.shared.id, zone: "main", door: "main-a", at: 77.2, by: "Door team", how: "scan" });
  return out;
}

const active = (s: State, e: Entry) => !s.undone[e.id];
/** Everything the organizer's system has been told so far, oldest first. Scans waiting on an offline device aren't in it yet. */
export function ledger(s: State): Entry[] {
  const waiting = s.clock >= outage.from && s.clock < outage.to;
  return [...crowd(s).filter((e) => !(waiting && e.offline)), ...s.entries].sort((a, b) => a.at - b.at);
}
/** What one door's device can see: the shared record while it's online, or its last copy plus its own scans while it isn't. */
export function known(s: State, door: DoorId): Entry[] {
  if (!dropped(s, door)) return ledger(s);
  const cut = cutAt(s, door);
  return [...crowd(s, cut), ...s.entries.filter((e) => e.at <= cut), ...(s.queues[door] ?? []), ...crowd(s).filter((e) => e.door === door && e.at > cut)].sort((a, b) => a.at - b.at);
}
export const waiting = (s: State, door: DoorId) => (s.queues[door]?.length ?? 0) + (door === outage.door && s.clock >= outage.from && s.clock < outage.to ? crowd(s).filter((e) => e.offline && e.door === door).length : 0);

let serial = 0;
const fresh = (kind: string, s: State) => `${kind}-${Math.round(s.clock * 100)}-${s.entries.length + s.reviews.length + s.audit.length}-${++serial}`;
const log = (s: State, who: string, what: string): Audit[] => [...s.audit, { at: s.clock, who, what }];

function decide(s: State, door: DoorId, g: Guest, zone: Zone, force = false): Verdict | null {
  const reason = s.blocked[g.id]?.reason ?? g.cancelled;
  if (reason) return { kind: "cancelled", guest: g, reason };
  const first = known(s, door).find((e) => e.guest === g.id && e.zone === zone && active(s, e));
  if (first) return { kind: "repeat", guest: g, first, again: first.door === door && s.clock - first.at < 0.34 };
  if (!force && !may(g, zone)) return { kind: "denied", guest: g, zone };
  if (!force && s.clock < zones[zone].opens) return { kind: "closed", guest: g, zone };
  return null;
}
function record(s: State, door: DoorId, g: Guest, who: string, how: How, reason?: string): { state: State; result: Verdict } {
  const offline = dropped(s, door);
  const entry: Entry = { id: fresh("e", s), guest: g.id, zone: doors[door].zone, door, at: s.clock, by: who, how, ...(offline ? { offline: true } : {}), ...(reason ? { reason } : {}) };
  const state = offline ? { ...s, queues: { ...s.queues, [door]: [...(s.queues[door] ?? []), entry] } } : { ...s, entries: [...s.entries, entry] };
  return { state, result: { kind: "admit", guest: g, entry, offline } };
}

/** A pass is held up to the scanner, or its code is typed in. */
export function scan(s: State, door: DoorId, text: string, who: string): { state: State; result: Verdict } {
  const read = parse(text);
  if (!read) return { state: s, result: { kind: "invalid", why: "unreadable", text } };
  const g = byCode.get(read.code) ?? s.added.find((x) => x.code === read.code);
  if (!g) return { state: s, result: { kind: "invalid", why: "unknown", text: pretty(read.code) } };
  if (read.sig && read.sig !== seal(read.code)) return { state: { ...s, audit: log(s, who, `A copied or altered pass for ${g.name} was refused at ${doors[door].name}.`) }, result: { kind: "invalid", why: "forged", text: pretty(read.code) } };
  return admit(s, door, g.id, who, read.sig ? "scan" : "typed");
}
/** Lets a guest in, if the rules allow it. Used by the scanner and by the search. */
export function admit(s: State, door: DoorId, id: string, who: string, how: How): { state: State; result: Verdict } {
  const g = guestOf(s, id);
  if (!g) return { state: s, result: { kind: "invalid", why: "unknown", text: id } };
  const no = decide(s, door, g, doors[door].zone);
  return no ? { state: s, result: no } : record(s, door, g, who, how);
}
/** A supervisor lets someone through a door their pass doesn't cover. It needs a reason and it's written down. */
export function override(s: State, door: DoorId, id: string, who: string, reason: string): { ok: true; state: State; result: Verdict } | { ok: false; error: string } {
  const g = guestOf(s, id);
  if (!g) return { ok: false, error: "That guest isn't on the list." };
  if (reason.trim().length < 4) return { ok: false, error: "Add a reason first. It goes on the record with your name." };
  const no = decide(s, door, g, doors[door].zone, true);
  if (no) return { ok: false, error: no.kind === "cancelled" ? "This pass was cancelled, so it can't be overridden here." : "They're already recorded at this door." };
  const done = record(s, door, g, who, "supervisor", reason.trim());
  return { ok: true, state: { ...done.state, audit: log(done.state, who, `Let ${g.name} into ${zones[doors[door].zone].name} without the right pass. Reason: ${reason.trim()}`) }, result: done.result };
}

export const goOffline = (s: State, door: DoorId): State => (s.cuts[door] !== undefined ? s : { ...s, clock: s.clock + 0.01, cuts: { ...s.cuts, [door]: s.clock } }); // a moment passes, so anything after this is news to the device
/** The door has a signal again, so its saved scans go to the organizer's system. Any that clash with another door are kept and flagged, never dropped. */
export function reconnect(s: State, door: DoorId): { state: State; sent: number; clashes: number } {
  const queue = s.queues[door] ?? [], cuts = { ...s.cuts }, queues = { ...s.queues };
  delete cuts[door]; delete queues[door];
  let state: State = { ...s, cuts, queues }, clashes = 0;
  for (const q of queue) {
    const other = ledger(state).find((e) => e.guest === q.guest && e.zone === q.zone && active(state, e));
    if (!other) { state = { ...state, entries: [...state.entries, q] }; continue; }
    clashes++;
    const g = guestOf(state, q.guest)!;
    state = { ...state, entries: [...state.entries, { ...q, clash: other.id }], reviews: [...state.reviews, { id: fresh("r", state), kind: "conflict", door, at: state.clock, guest: g.id, entries: [other.id, q.id], detail: `${g.name}'s pass was let in at ${doors[other.door].name} at ${clockText(other.at)} and at ${doors[q.door].name} at ${clockText(q.at)}, while that door had no signal.` }] };
  }
  return { state: queue.length ? { ...state, audit: log(state, "System", `${doors[door].name} reconnected and sent ${queue.length} saved ${queue.length === 1 ? "scan" : "scans"}${clashes ? `, ${clashes} of them flagged for review` : ""}.`) } : state, sent: queue.length, clashes };
}
/** Moves the evening on. */
export const advance = (s: State, minutes: number): State => (s.clock >= END ? s : { ...s, clock: Math.min(END, s.clock + minutes) });

/** Takes a check-in back, for example when the wrong person was tapped in the search. */
export function undo(s: State, entryId: string, who: string, reason: string): { ok: true; state: State } | { ok: false; error: string } {
  const e = [...ledger(s), ...Object.values(s.queues).flat()].find((x) => x!.id === entryId);
  if (!e) return { ok: false, error: "That check-in can't be found." };
  if (s.undone[entryId]) return { ok: false, error: "That check-in was already taken back." };
  if (reason.trim().length < 4) return { ok: false, error: "Add a reason first. It goes on the record with your name." };
  const g = guestOf(s, e.guest);
  return { ok: true, state: { ...s, undone: { ...s.undone, [entryId]: { at: s.clock, by: who, reason: reason.trim() } }, audit: log(s, who, `Took back ${g?.name ?? "a guest"}'s check-in at ${doors[e.door].name} (${clockText(e.at)}). Reason: ${reason.trim()}`) } };
}

/** The door team asks a supervisor to come, with what they've seen. */
export function callSupervisor(s: State, door: DoorId, kind: "repeat" | "help", detail: string, guest?: string): State {
  if (s.reviews.some((r) => !s.decided[r.id] && r.kind === kind && r.door === door && r.guest === guest)) return s;
  return { ...s, reviews: [...s.reviews, { id: fresh("r", s), kind, door, at: s.clock, guest, detail }] };
}
export function requestWalkIn(s: State, door: DoorId, person: NonNullable<Review["person"]>): { ok: true; state: State } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (person.name.trim().split(/\s+/).length < 2) errors.name = "Enter their first name and surname, as on their ID.";
  if (person.host.trim().length < 3) errors.host = "Say who invited them, or which table they're joining.";
  if (person.phone && !/^[+\d][\d\s]{6,}$/.test(person.phone.trim())) errors.phone = "That phone number doesn't look right. Leave it empty if they'd rather not give one.";
  if (Object.keys(errors).length) return { ok: false, errors };
  const clean = { name: person.name.trim(), company: person.company.trim(), host: person.host.trim(), phone: person.phone.trim() };
  return { ok: true, state: { ...s, reviews: [...s.reviews, { id: fresh("r", s), kind: "walk-in", door, at: s.clock, detail: `${clean.name} isn't on the list. ${clean.host}`, person: clean }] } };
}

const scripted = (): Review[] => [
  { id: "s-twice", kind: "repeat", door: "main-a", at: 52.3, guest: sample.twice.id, detail: `${sample.twice.name}'s pass was shown again 40 seconds after it was used. The second person was asked to wait.` },
  { id: "s-walk", kind: "walk-in", door: "main-b", at: 62.5, detail: "Ifeoma Chukwu isn't on the list. Says she's the guest of Zenith Grains, table 31.", person: { name: "Ifeoma Chukwu", company: "Zenith Grains", host: "Guest of Zenith Grains, table 31", phone: "0803 555 0117" } },
  { id: "s-clash", kind: "conflict", door: "main-c", at: outage.to, guest: sample.shared.id, entries: ["c-second-use", `c-${sample.shared.id}-main`], detail: `${sample.shared.name}'s pass was let in at ${doors["main-c"].name} at ${clockText(sample.shared.plan!.at)}, while that door had no signal, and at ${doors["main-a"].name} at 19:17.` },
];
/** Everything waiting for a supervisor, newest first, then what's been dealt with. */
export function reviews(s: State): Review[] {
  return [...scripted().filter((r) => r.at <= s.clock), ...s.reviews].map((r) => ({ ...r, done: s.decided[r.id] })).sort((a, b) => Number(!!a.done) - Number(!!b.done) || b.at - a.at);
}
export const outcomes: Record<Review["kind"], [Outcome, string, string][]> = {
  repeat: [["once", "It was the same guest", "Nothing changes. They're already counted."], ["two", "A second person tried the pass", "They were turned away. The pass stays valid for its owner."], ["block", "Block this pass", "Nobody else gets in with it tonight, at any door."]],
  conflict: [["once", "Same guest, count them once", "The later check-in is taken back."], ["two", "Two people used one pass", "Both stay on the record and the pass is blocked from now on."]],
  "walk-in": [["approve", "Approve and let them in", "They get a pass for the main entrance and the awards hall."], ["decline", "Decline", "The door team is told. Nothing is added to the list."]],
  help: [["noted", "Dealt with", "Closes the request."]],
};
/** A supervisor settles something. The decision, the name and the time are all kept. */
export function settle(s: State, id: string, outcome: Outcome, who: string, note = ""): { ok: true; state: State } | { ok: false; error: string } {
  const r = reviews(s).find((x) => x.id === id);
  if (!r) return { ok: false, error: "That request can't be found." };
  if (r.done) return { ok: false, error: `${r.done.by} already dealt with this at ${clockText(r.done.at)}.` };
  if (!outcomes[r.kind].some(([o]) => o === outcome)) return { ok: false, error: "That isn't a choice for this request." };
  if (outcome === "decline" && note.trim().length < 4) return { ok: false, error: "Say why, so the door team can explain it kindly." };
  let state: State = { ...s, decided: { ...s.decided, [id]: { outcome, by: who, at: s.clock, note: note.trim() } } };
  const g = r.guest ? guestOf(s, r.guest) : undefined, name = g?.name ?? r.person?.name ?? "a guest";
  if (outcome === "block" || (outcome === "two" && r.kind === "conflict")) state = { ...state, blocked: { ...state.blocked, [g!.id]: { at: s.clock, reason: `Blocked at ${clockText(s.clock)} tonight after it was used by more than one person.` } }, audit: log(state, who, `Blocked ${name}'s pass after it was used more than once.`) };
  else if (outcome === "once" && r.kind === "conflict" && r.entries) {
    const later = ledger(s).filter((e) => r.entries!.includes(e.id)).sort((a, b) => b.at - a.at)[0];
    if (later) state = { ...state, undone: { ...state.undone, [later.id]: { at: s.clock, by: who, reason: "Same guest, recorded at two doors" } }, audit: log(state, who, `Counted ${name} once. Their second check-in at ${doors[later.door].name} was taken back.`) };
  } else if (outcome === "approve" && r.person) {
    const n = s.added.length + 1, code = `WALK${String(n).padStart(4, "0")}`;
    const guest: Guest = { id: `w${n}`, code, name: r.person.name, company: r.person.company || "Walk-in", category: "guest", email: "", phone: r.person.phone, note: `Walk-in approved by ${who}. ${r.person.host}` };
    state = { ...state, added: [...state.added, guest], entries: [...state.entries, { id: fresh("e", state), guest: guest.id, zone: "main", door: r.door, at: s.clock, by: who, how: "walk-in" }], audit: log(state, who, `Approved ${name} as a walk-in at ${doors[r.door].name}. ${r.person.host}`) };
  } else state = { ...state, audit: log(state, who, `${r.kind === "walk-in" ? "Declined" : "Reviewed"} ${name} at ${doors[r.door].name}: ${outcomes[r.kind].find(([o]) => o === outcome)![1].toLowerCase()}.${note.trim() ? ` ${note.trim()}` : ""}`) };
  return { ok: true, state };
}

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").trim();
function distance(a: string, b: string) { if (Math.abs(a.length - b.length) > 2) return 3; let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; } return row[b.length]; }
/** Finds a guest when there's no code to scan: by name (even misspelt or shortened), company, phone or pass code. */
export function find(s: State, query: string, limit = 8): { guest: Guest; why: string }[] {
  const q = plain(query), digits = query.replace(/\D/g, ""), words = q.split(" ").filter((w) => w.length > 1 && !/^\d+$/.test(w)), code = parse(query)?.code;
  if (q.length < 2) return [];
  const found: { guest: Guest; why: string; score: number }[] = [];
  for (const guest of everyone(s)) {
    if (code && guest.code === code) { found.push({ guest, why: "Pass code", score: 100 }); continue; }
    if (digits.length >= 4 && guest.phone.replace(/\D/g, "").endsWith(digits)) { found.push({ guest, why: `Phone ends ${digits.slice(-4)}`, score: 90 }); continue; }
    if (!words.length) continue;
    const names = plain(guest.name).split(" "), firm = plain(guest.company);
    let score = 0, loose = false, viaFirm = false;
    for (const w of words) {
      if (names.some((n) => n === w)) score += 12;
      else if (names.some((n) => n.startsWith(w) || (w.length > 3 && n.includes(w)))) score += 8;
      else if (firm.split(" ").some((f) => f.startsWith(w))) { score += 5; viaFirm = true; }
      else if (w.length > 3 && names.some((n) => distance(n, w) <= (w.length > 6 ? 2 : 1))) { score += 5; loose = true; }
      else { score = 0; break; }
    }
    if (score) found.push({ guest, why: loose ? "Name spelt differently" : viaFirm ? `Works at ${guest.company}` : "Name", score: score + (plain(guest.name) === q ? 20 : 0) });
  }
  return found.sort((a, b) => b.score - a.score || a.guest.name.localeCompare(b.guest.name)).slice(0, limit);
}

/** The numbers on the operations screen. Only what the organizer's system has actually been told. */
export function summary(s: State) {
  const all = ledger(s).filter((e) => active(s, e)), inside = new Map<Zone, Set<string>>(), perDoor = new Map<DoorId, number>(), perCategory = new Map<string, number>();
  const trend = Array.from({ length: Math.ceil(END / 5) }, () => 0);
  for (const e of all) {
    const set = inside.get(e.zone) ?? new Set<string>();
    if (set.has(e.guest)) continue;
    set.add(e.guest); inside.set(e.zone, set);
    perDoor.set(e.door, (perDoor.get(e.door) ?? 0) + 1);
    if (e.zone === "main") { const g = guestOf(s, e.guest); if (g) perCategory.set(g.category, (perCategory.get(g.category) ?? 0) + 1); trend[Math.min(trend.length - 1, Math.floor(e.at / 5))]++; }
  }
  const people = everyone(s), off = people.filter((g) => g.cancelled || s.blocked[g.id]).length, here = inside.get("main")?.size ?? 0;
  const recent = all.filter((e) => e.zone === "main" && e.at > s.clock - 5).length;
  return {
    invited: people.length, here, expected: people.length - off - here, off, perMinute: recent / 5,
    zones: Object.fromEntries((Object.keys(zones) as Zone[]).map((z) => [z, inside.get(z)?.size ?? 0])) as Record<Zone, number>,
    doors: doorIds.map((id) => ({ id, ...doors[id], count: perDoor.get(id) ?? 0, offline: dropped(s, id), since: dropped(s, id) ? cutAt(s, id) : undefined, recent: all.filter((e) => e.door === id && e.at > s.clock - 5).length, open: s.clock >= zones[doors[id].zone].opens })),
    categories: (Object.keys(categories) as (keyof typeof categories)[]).map((c) => ({ id: c, name: categories[c].name, here: perCategory.get(c) ?? 0, of: people.filter((g) => g.category === c).length })),
    trend, open: reviews(s).filter((r) => !r.done).length,
  };
}
/** The latest things one door did, newest first, with its own unsent scans included. */
export const recent = (s: State, door: DoorId, limit = 12) => known(s, door).filter((e) => e.door === door).slice(-limit).reverse();
