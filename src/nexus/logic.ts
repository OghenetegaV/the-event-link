import { basePeople, newCode, repeatable } from "./people.ts";
import { companies, sessions, speakers, vipCode } from "./programme.ts";
import { certificateDays, dayIds, days, halls, typeIds, types, type Change, type Company, type Context, type Day, type HallId, type Person, type PersonType, type Session, type Slot, type Speaker, type State, type Task, type ThemeId } from "./model.ts";

/** The summit's rules, kept apart from the screens so they can be tested on their own. Nothing here changes what it's given. */

export function seedState(): State {
  const empty: State = {
    version: 1, sessions: structuredClone(sessions), speakers: structuredClone(speakers), companies: structuredClone(companies), people: {},
    places: Object.fromEntries(typeIds.map((t) => [t, types[t].places])) as State["places"],
    rules: Object.fromEntries(typeIds.map((t) => [t, types[t].rule])) as State["rules"],
    open: true, changes: [], waits: {}, outbox: [], log: [],
    notices: [{ id: "n1", at: "2027-09-15T08:00:00.000Z", title: "Your pass is ready", text: "Open it once before you travel and it will work without internet." }],
  };
  const waiting = basePeople.filter((p) => p.type === "general" && p.days.includes(1) && !p.saved.includes("ws-prompt-audit")).slice(40, 45).map((p) => p.id);
  let s: State = { ...empty, waits: { "ws-prompt-audit": waiting } };
  const early = { who: "Programme team" };
  const ok = (r: ReturnType<typeof changeSession>) => { if (r.ok) s = r.state; };
  ok(changeSession(s, { ...early, now: "2027-09-08T13:05:00.000Z" }, "cooling", { hall: "main" }, "More people saved this than Hall Two could hold.", { before: { hall: "two" } }));
  ok(changeSession(s, { ...early, now: "2027-09-16T10:40:00.000Z" }, "night-bus", { hall: "studio" }, "Swapped rooms with another session so the drawings can go on the wall.", { before: { hall: "two" } }));
  return { ...s, outbox: [], log: s.log };
}

/* ---------- Reading ---------- */

export const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export const timeOf = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : (items[0] ?? ""));
export const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
export const inOrder = (a: Session, b: Session) => a.day - b.day || a.start.localeCompare(b.start) || Object.keys(halls).indexOf(a.hall) - Object.keys(halls).indexOf(b.hall);
export const slotOf = ({ day, start, end, hall, speakers: who, cancelled }: Session): Slot => ({ day, start, end, hall, speakers: who, ...(cancelled && { cancelled }) });
export const overlap = (a: Slot, b: Slot) => a.day === b.day && a.start < b.end && b.start < a.end;
export const find = (s: State, id: string) => s.sessions.find((x) => x.id === id);

let merged: { from: State["people"]; all: Person[] } | null = null;
/** Everyone, with this demo's changes laid over the sample list. */
export function everyone(s: State): Person[] {
  if (merged?.from === s.people) return merged.all;
  const known = new Set(basePeople.map((p) => p.id));
  const all = [...basePeople.map((p) => s.people[p.id] ?? p), ...Object.values(s.people).filter((p) => !known.has(p.id))];
  merged = { from: s.people, all };
  return all;
}
export const personById = (s: State, id: string) => s.people[id] ?? basePeople.find((p) => p.id === id);
export const tidyCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const showCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
export const personByCode = (s: State, raw: string) => { const code = tidyCode(raw); return code ? everyone(s).find((p) => p.code === code) : undefined; };
export const speakerByCode = (s: State, raw: string) => s.speakers.find((x) => tidyCode(x.code) === tidyCode(raw));
export const companyByCode = (s: State, raw: string) => s.companies.find((x) => tidyCode(x.code) === tidyCode(raw));

/** How many confirmed people have each session in their plan. */
export function interest(s: State) {
  const n: Record<string, number> = {};
  for (const p of everyone(s)) if (p.status === "confirmed") for (const id of p.saved) n[id] = (n[id] ?? 0) + 1;
  return n;
}
export const holders = (s: State, id: string) => everyone(s).filter((p) => p.status === "confirmed" && p.saved.includes(id));
export const taken = (s: State, type: PersonType) => everyone(s).filter((p) => p.type === type && p.status === "confirmed").length;
export const team = (s: State, company: string) => everyone(s).filter((p) => p.company === company && p.status === "confirmed");

export const planOf = (s: State, saved: string[]) => s.sessions.filter((x) => saved.includes(x.id)).sort(inOrder);
/** Pairs of saved sessions that can't both be attended. */
export function clashes(s: State, saved: string[]) {
  const plan = planOf(s, saved).filter((x) => !x.cancelled);
  return plan.flatMap((a, i) => plan.slice(i + 1).filter((b) => overlap(a, b)).map((b) => [a, b] as const));
}
/** Something else to do in the same slot, best match first. */
export function instead(s: State, session: Slot & { id: string; theme: ThemeId }, saved: string[]) {
  const others = planOf(s, saved).filter((x) => x.id !== session.id && !x.cancelled);
  const n = interest(s);
  return s.sessions
    .filter((x) => x.id !== session.id && !x.cancelled && !x.full && !saved.includes(x.id) && x.day === session.day && overlap(x, session) && !others.some((o) => overlap(o, x)) && !(x.reserve && (n[x.id] ?? 0) >= halls[x.hall].seats))
    .sort((a, b) => Number(b.theme === session.theme) - Number(a.theme === session.theme));
}
export const versionOf = (s: State) => s.changes.length + 1;
/** Changes to this person's own sessions that they haven't read yet. */
export const unread = (s: State, p: Pick<Person, "saved" | "seen">) => s.changes.slice(p.seen).filter((c) => p.saved.includes(c.session));

const hallName = (h: HallId) => halls[h].name;
/** What moved, in words, with the old detail beside the new one. */
export function describe(s: State, c: Change) {
  const names = (ids: string[]) => list(ids.map((id) => s.speakers.find((x) => x.id === id)?.name ?? id));
  if (c.after.cancelled && !c.before.cancelled) return ["Cancelled"];
  const out: string[] = [];
  if (!c.after.cancelled && c.before.cancelled) out.push("Back on");
  if (c.before.day !== c.after.day) out.push(`Now on ${days[c.after.day].long}, not ${days[c.before.day].long}`);
  if (c.before.start !== c.after.start || c.before.end !== c.after.end) out.push(`Now ${c.after.start} to ${c.after.end}, not ${c.before.start} to ${c.before.end}`);
  if (c.before.hall !== c.after.hall) out.push(`Now in ${hallName(c.after.hall)}, not ${hallName(c.before.hall)}`);
  if (c.before.speakers.join() !== c.after.speakers.join()) out.push(c.after.speakers.length ? `Now with ${names(c.after.speakers)}, not ${names(c.before.speakers)}` : "The speaker can't make it. We're finding someone");
  return out;
}

export type Problem = { stop: boolean; text: string };
/** Checks a session's new place in the programme before anybody hears about it. */
export function problems(s: State, id: string, next: Slot): Problem[] {
  if (next.cancelled) return [];
  const session = find(s, id)!;
  const out: Problem[] = [];
  if (!/^\d\d:\d\d$/.test(next.start) || !/^\d\d:\d\d$/.test(next.end) || next.end <= next.start) return [{ stop: true, text: "The end time has to be after the start time" }];
  if (next.start < "08:30" || next.end > "18:00") out.push({ stop: true, text: "The building is only open to guests from 08:30 to 18:00" });
  for (const other of s.sessions) {
    if (other.id === id || other.cancelled || !overlap(other, next)) continue;
    if (other.hall === next.hall) out.push({ stop: true, text: `${hallName(next.hall)} is taken by “${other.title}”, ${other.start} to ${other.end}` });
    for (const who of next.speakers) if (other.speakers.includes(who)) out.push({ stop: true, text: `${s.speakers.find((x) => x.id === who)?.name} is on stage in “${other.title}” then` });
  }
  const n = interest(s)[id] ?? 0, seats = halls[next.hall].seats;
  if (session.reserve && n > seats) out.push({ stop: true, text: `${count(n, "person", "people")} hold a place, and ${hallName(next.hall)} has ${seats}` });
  else if (n > seats) out.push({ stop: false, text: `${count(n, "person", "people")} saved this, and ${hallName(next.hall)} has ${seats} seats` });
  if (!next.speakers.length) out.push({ stop: false, text: "Nobody is down to speak" });
  return out;
}
/** Everyone a change touches: who has it saved, and who would end up with a clash because of it. */
export function affected(s: State, id: string, next: Slot) {
  const people = holders(s, id);
  const clash = next.cancelled ? [] : people.filter((p) => planOf(s, p.saved).some((o) => o.id !== id && !o.cancelled && overlap(o, next) && !overlap(o, find(s, id)!)));
  return { people, clash };
}

/** Bigger rooms free on the same day, best first: the fewest people left with an overlap, then the closest time. */
export function openings(s: State, sid: string) {
  const x = find(s, sid)!, length = minutes(x.end) - minutes(x.start), saved = interest(s)[sid] ?? 0;
  const all: { slot: Slot; clash: number; far: number }[] = [];
  for (const hall of Object.keys(halls) as HallId[]) {
    if (halls[hall].seats < saved) continue;
    for (let t = 9 * 60; t + length <= 17 * 60; t += 15) {
      const slot: Slot = { ...slotOf(x), hall, start: timeOf(t), end: timeOf(t + length) };
      if (problems(s, sid, slot).some((p) => p.stop)) continue;
      all.push({ slot, clash: affected(s, sid, slot).clash.length, far: Math.abs(t - minutes(x.start)) });
    }
  }
  return all.sort((a, b) => a.clash - b.clash || a.far - b.far);
}

/** Things the organizer should look at, most pressing first. Each says what, why and where to fix it. */
export type Alert = { id: string; level: "now" | "soon"; what: string; why: string; href: string; action: string };
export function alerts(s: State): Alert[] {
  const out: Alert[] = [];
  const n = interest(s);
  for (const x of [...s.sessions].sort(inOrder)) {
    if (x.cancelled) continue;
    const seats = halls[x.hall].seats, saved = n[x.id] ?? 0;
    if (!x.speakers.length) out.push({ id: `who-${x.id}`, level: "now", what: `“${x.title}” has no speaker`, why: `${count(saved, "person has", "people have")} it saved for ${days[x.day].long} at ${x.start}.`, href: `/nexus/control/programme?open=${x.id}`, action: "Find a replacement or cancel" });
    if (!x.reserve && saved > seats) out.push({ id: `seats-${x.id}`, level: "now", what: `“${x.title}” is too popular for ${hallName(x.hall)}`, why: `${saved} people saved it and there are ${seats} seats, so about ${saved - seats} would be turned away at the door.`, href: `/nexus/control/programme?open=${x.id}`, action: "Look for a bigger room" });
  }
  const asking = everyone(s).filter((p) => p.status === "review").length;
  if (asking) out.push({ id: "review", level: "now", what: `${count(asking, "request is", "requests are")} waiting for a decision`, why: "Media and VIP guests can't book travel until they hear from you.", href: "/nexus/control/registrations?show=review", action: "Review them" });
  for (const t of typeIds) {
    const left = s.places[t] - taken(s, t);
    if (s.rules[t] === "open" && left <= 20) out.push({ id: `places-${t}`, level: left <= 0 ? "now" : "soon", what: left <= 0 ? `${types[t].name} places are full` : `${count(left, "attendee place")} left`, why: left <= 0 ? "New people are joining the waiting list." : "After that, new people join a waiting list automatically.", href: "/nexus/control/registrations", action: "Change the number of places" });
  }
  const late = s.speakers.filter((x) => !x.done.includes("slides") && s.sessions.some((y) => !y.cancelled && y.speakers.includes(x.id)));
  if (late.length) out.push({ id: "slides", level: "soon", what: `${count(late.length, "speaker hasn't", "speakers haven't")} sent slides`, why: `${list(late.slice(0, 3).map((x) => x.name))}${late.length > 3 ? ` and ${late.length - 3} more` : ""}. The stage team loads them the day before.`, href: "/nexus/control/people", action: "Send a reminder" });
  const queue = Object.entries(s.waits).filter(([, w]) => w.length);
  for (const [id, w] of queue) out.push({ id: `wait-${id}`, level: "soon", what: `${count(w.length, "person is", "people are")} waiting for “${find(s, id)?.title}”`, why: "They'll be offered a place automatically if someone drops out.", href: `/nexus/control/programme?open=${id}`, action: "See the session" });
  return out.sort((a, b) => Number(a.level === "soon") - Number(b.level === "soon"));
}

export const earned = (p: Person) => p.status === "confirmed" && p.came.length >= Math.min(certificateDays, p.days.length);

/* ---------- Writing ---------- */

type Done<T = unknown> = { ok: true; state: State } & T;
type Refused = { ok: false; why: string; field?: string };
const chance = () => crypto.getRandomValues(new Uint32Array(1))[0];
const id = (kind: string, ctx: Context) => `${kind}-${Date.parse(ctx.now).toString(36)}-${chance().toString(36)}`;
const note = (s: State, ctx: Context, what: string): State => ({ ...s, log: [...s.log, { id: id("log", ctx), at: ctx.now, who: ctx.who, what }].slice(-400) });
const send = (s: State, ctx: Context, to: string, subject: string, body: string, href?: string): State => ({ ...s, outbox: [{ id: id("m", ctx), at: ctx.now, to, subject, body, ...(href && { href }) }, ...s.outbox].slice(0, 60) });
const put = (s: State, p: Person): State => ({ ...s, people: { ...s.people, [p.id]: p } });
export const patchPerson = (s: State, who: string, patch: Partial<Person>): State => { const p = personById(s, who); return p ? put(s, { ...p, ...patch }) : s; };

/** Moves, renames, cancels or restores a session. Everyone who saved it hears once, with the old and new details. */
export function changeSession(s: State, ctx: Context, sid: string, patch: Partial<Slot>, reason: string, was: { before?: Partial<Slot> } = {}): Done<{ change: Change }> | Refused {
  const session = find(s, sid);
  if (!session) return { ok: false, why: "That session isn't on the programme any more" };
  const before = { ...slotOf(session), ...was.before };
  const after: Slot = { ...slotOf(session), ...patch };
  if (!after.cancelled) delete after.cancelled;
  if (JSON.stringify(before) === JSON.stringify(after)) return { ok: false, why: "Nothing has changed yet" };
  const stop = problems(s, sid, after).find((p) => p.stop);
  if (stop) return { ok: false, why: stop.text };
  const { people } = affected(s, sid, after);
  const change: Change = { id: id("c", ctx), at: ctx.now, by: ctx.who, session: sid, reason: reason.trim(), before, after, told: people.length };
  let next: State = { ...s, changes: [...s.changes, change], sessions: s.sessions.map((x) => { if (x.id !== sid) return x; const moved = { ...x, ...after }; if (!after.cancelled) delete moved.cancelled; delete moved.full; return moved; }) };
  const words = describe(next, change).join(". ");
  next = note(next, ctx, `“${session.title}”: ${words}. ${count(people.length, "person", "people")} told.`);
  if (people.length) next = send(next, ctx, `${count(people.length, "person", "people")} who saved this session`, `${after.cancelled ? "Cancelled" : "Changed"}: ${session.title}`, `${words}.${change.reason ? ` ${change.reason}` : ""} Your schedule is already up to date.`, "/nexus/me");
  const speaking = [...new Set([...before.speakers, ...after.speakers])].map((x) => s.speakers.find((y) => y.id === x)?.name).filter(Boolean) as string[];
  if (speaking.length) next = send(next, ctx, list(speaking), `Your session has changed: ${session.title}`, `${words}.${change.reason ? ` ${change.reason}` : ""}`, "/nexus/speaker");
  return { ok: true, state: next, change };
}
/** Door staff can close a full room, and open it again. It isn't a programme change, so nobody gets a message for it. */
export function setFull(s: State, ctx: Context, sid: string, full: boolean): State {
  const x = find(s, sid);
  if (!x || !!x.full === full) return s;
  return note({ ...s, sessions: s.sessions.map((y) => (y.id === sid ? { ...y, full: full || undefined } : y)) }, ctx, `“${x.title}” ${full ? "marked as full at the door" : "is letting people in again"}.`);
}

export type SaveResult = Done<{ result: "saved" | "waiting" | "removed" }> | Refused;
/** Adds or removes a session. Workshops hold real places, so a full one starts a queue, and a freed place goes to whoever is first. */
export function toggleSession(s: State, ctx: Context, who: string, sid: string): SaveResult {
  const p = personById(s, who), x = find(s, sid);
  if (!p || !x) return { ok: false, why: "We couldn't find that session" };
  const queue = s.waits[sid] ?? [];
  if (p.saved.includes(sid)) {
    let next = put(s, { ...p, saved: p.saved.filter((i) => i !== sid) });
    if (x.reserve) next = fillWorkshop(next, ctx, sid);
    return { ok: true, state: next, result: "removed" };
  }
  if (queue.includes(who)) return { ok: true, state: { ...s, waits: { ...s.waits, [sid]: queue.filter((i) => i !== who) } }, result: "removed" };
  if (x.cancelled) return { ok: false, why: "This session has been cancelled" };
  if (!p.days.includes(x.day)) return { ok: false, why: `Your pass doesn't cover ${days[x.day].long}. You can add the day in your portal` };
  if (x.reserve) {
    const clash = planOf(s, p.saved).find((o) => o.reserve && !o.cancelled && overlap(o, x));
    if (clash) return { ok: false, why: `You already hold a place in “${clash.title}” at the same time. Give that one up first` };
    if ((interest(s)[sid] ?? 0) >= halls[x.hall].seats) return { ok: true, state: { ...s, waits: { ...s.waits, [sid]: [...queue, who] } }, result: "waiting" };
  }
  return { ok: true, state: put(s, { ...p, saved: [...p.saved, sid] }), result: "saved" };
}
function fillWorkshop(s: State, ctx: Context, sid: string): State {
  const x = find(s, sid)!;
  let next = s;
  while ((next.waits[sid]?.length ?? 0) && (interest(next)[sid] ?? 0) < halls[x.hall].seats) {
    const [first, ...rest] = next.waits[sid];
    next = { ...next, waits: { ...next.waits, [sid]: rest } };
    const p = personById(next, first);
    if (!p || p.status !== "confirmed" || p.saved.includes(sid)) continue;
    next = put(next, { ...p, saved: [...p.saved, sid] });
    next = send(next, ctx, p.name, `You have a place: ${x.title}`, `Someone gave up their place, and you were next. ${days[x.day].long}, ${x.start}, ${hallName(x.hall)}. If you can't make it, please let it go so the next person can come.`, "/nexus/me");
    next = note(next, ctx, `${p.name} moved off the waiting list for “${x.title}”.`);
  }
  return next;
}

export type Form = { type: PersonType; name: string; email: string; org: string; role: string; country: string; days: Day[]; interests: ThemeId[]; access: string; code: string; reason: string; link: string };
export const blank = (type: PersonType): Form => ({ type, name: "", email: "", org: "", role: "", country: "", days: [1, 2, 3], interests: [], access: "", code: "", reason: "", link: "" });
export const goodEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Says exactly what is missing, by field. */
export function check(s: State, f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  const rule = s.rules[f.type];
  if (!f.name.trim()) e.name = "Tell us your full name, as you'd like it on your badge";
  if (!f.email.trim()) e.email = "We need your email address to send your pass";
  else if (!goodEmail(f.email)) e.email = "That doesn't look like a full email address. It should look like name@example.com";
  if (!f.org.trim() && f.type !== "sponsor" && f.type !== "exhibitor") e.org = f.type === "media" ? "Tell us which outlet you work for" : "Tell us where you work or study, or write “Independent”";
  if (!f.days.length) e.days = "Choose at least one day";
  if (rule === "code" && !f.code.trim()) e.code = f.type === "speaker" ? "Type the code from your speaker letter" : "Type your company's code. Whoever runs your stand or sponsorship has it";
  else if (f.type === "speaker" && f.code.trim() && !speakerByCode(s, f.code)) e.code = "We don't recognize that speaker code. It starts with SPK";
  else if ((f.type === "sponsor" || f.type === "exhibitor") && f.code.trim()) {
    const c = companyByCode(s, f.code);
    if (!c || c.kind !== f.type) e.code = `We don't recognize that code. ${f.type === "sponsor" ? "Sponsor codes start with SPN" : "Exhibitor codes start with EXH"}`;
    else if (team(s, c.id).length >= c.places) e.code = `${c.name} has used all ${c.places} of its places. Ask your team to free one up, or call us on the help line`;
  } else if (f.type === "vip" && f.code.trim() && tidyCode(f.code) !== tidyCode(vipCode)) e.code = "We don't recognize that invitation code. Leave it empty to ask for a place instead";
  if (f.type === "vip" && !f.code.trim() && !f.reason.trim()) e.reason = "Tell us who invited you, or why you'd like to come";
  if (f.type === "media" && !f.reason.trim()) e.reason = "Tell us what you plan to cover";
  if (f.type === "media" && !f.link.trim()) e.link = "Add a link to recent work, so we can check it quickly";
  return e;
}

export type Registered = Done<{ person: Person }> | (Refused & { exists?: boolean; state?: State });
export function register(s: State, ctx: Context, f: Form, saved: string[] = []): Registered {
  if (!s.open) return { ok: false, why: "Registration has closed" };
  const e = check(s, f);
  const wrong = Object.entries(e)[0];
  if (wrong) return { ok: false, field: wrong[0], why: wrong[1] };
  const email = f.email.trim().toLowerCase();
  const twin = everyone(s).find((p) => p.email.toLowerCase() === email && p.status !== "cancelled" && p.status !== "declined");
  if (twin) return { ok: false, exists: true, why: "exists", state: recover(s, ctx, email) };
  const company = f.type === "sponsor" || f.type === "exhibitor" ? companyByCode(s, f.code) : undefined;
  const speaker = f.type === "speaker" ? speakerByCode(s, f.code) : undefined;
  const invited = f.type === "vip" && tidyCode(f.code) === tidyCode(vipCode);
  const room = s.places[f.type] > taken(s, f.type);
  const status = s.rules[f.type] === "approval" && !invited ? "review" : room ? "confirmed" : "waiting";
  const person: Person = {
    id: id("n", ctx), code: newCode(repeatable(1 + (chance() % 2147483000))), name: f.name.trim(), email, org: company?.name ?? f.org.trim(), role: f.role.trim(), country: f.country, type: f.type, status, at: ctx.now,
    days: [...f.days].sort(), interests: f.interests, saved: [], open: false, share: false, seen: s.changes.length, came: [],
    ...(f.access.trim() && { access: f.access.trim() }), ...(f.reason.trim() && { reason: f.reason.trim() }), ...(f.link.trim() && { link: f.link.trim() }), ...(company && { company: company.id }), ...(speaker && { speaker: speaker.id }),
  };
  let next = put(s, person);
  // Sessions picked before registering come along, following the same rules as everyone else's.
  if (status !== "review") for (const sid of saved) { const r = toggleSession(next, ctx, person.id, sid); if (r.ok) next = r.state; }
  const words = { confirmed: ["You're coming to Nexus Summit", "Your pass and your schedule are in your portal. Open the pass once before you travel and it works offline."], waiting: ["You're on the waiting list", "Every place is taken right now. If one comes up it's yours automatically, in the order people joined."], review: ["We've got your request", "A person reads every request. We aim to answer within two working days, and you'll hear either way."] }[status];
  next = send(next, ctx, person.name, words[0], words[1], `/nexus/me?code=${person.code}`);
  next = note(next, ctx, `${person.name} registered (${types[f.type].name.toLowerCase()}${status === "confirmed" ? "" : status === "review" ? ", needs a decision" : ", waiting list"}).`);
  return { ok: true, state: next, person: personById(next, person.id)! };
}
/** Fills freed places from the waiting list, first come first served. */
function fillPlaces(s: State, ctx: Context, type: PersonType): State {
  let next = s;
  for (const p of everyone(s).filter((x) => x.type === type && x.status === "waiting").sort((a, b) => a.at.localeCompare(b.at))) {
    if (taken(next, type) >= next.places[type]) break;
    next = put(next, { ...p, status: "confirmed" });
    next = send(next, ctx, p.name, "A place has come up, and it's yours", "Your pass is in your portal now. If you can't come after all, please cancel so the next person can.", `/nexus/me?code=${p.code}`);
    next = note(next, ctx, `${p.name} moved from the waiting list to confirmed.`);
  }
  return next;
}
export function setPlaces(s: State, ctx: Context, type: PersonType, places: number): Done | Refused {
  const now = taken(s, type);
  if (!Number.isInteger(places) || places < 0) return { ok: false, why: "Type a whole number" };
  if (places < now) return { ok: false, why: `${now.toLocaleString("en-GB")} people are already confirmed, so it can't be lower than that` };
  if (places === s.places[type]) return { ok: true, state: s };
  const next = note({ ...s, places: { ...s.places, [type]: places } }, ctx, `${types[type].plural}: places changed from ${s.places[type]} to ${places}.`);
  return { ok: true, state: fillPlaces(next, ctx, type) };
}
export function setRule(s: State, ctx: Context, type: PersonType, rule: State["rules"][PersonType]): State {
  return s.rules[type] === rule ? s : note({ ...s, rules: { ...s.rules, [type]: rule } }, ctx, `${types[type].plural}: now ${rule === "open" ? "confirmed automatically" : rule === "approval" ? "reviewed by a person" : "need a code"}.`);
}
export function decide(s: State, ctx: Context, who: string, yes: boolean, why = ""): State {
  const p = personById(s, who);
  if (!p || p.status !== "review") return s;
  const room = s.places[p.type] > taken(s, p.type);
  const status = !yes ? "declined" : room ? "confirmed" : "waiting";
  let next = put(s, { ...p, status, ...(why.trim() && { decision: why.trim() }) });
  next = send(next, ctx, p.name, status === "confirmed" ? "You're approved for Nexus Summit" : status === "waiting" ? "You're approved, and on the waiting list" : "About your request", status === "declined" ? `We can't offer you a place this year.${why.trim() ? ` ${why.trim()}` : ""} Attendee registration is still open to you.` : "Your portal has the details.", `/nexus/me?code=${p.code}`);
  return note(next, ctx, `${p.name}'s ${types[p.type].name.toLowerCase()} request ${status === "declined" ? "declined" : "approved"}.`);
}
/** Undoes a decision made by mistake. */
export function reopen(s: State, ctx: Context, who: string): State {
  const p = personById(s, who);
  return p && p.reason && (p.status === "declined" || p.status === "confirmed") ? note(put(s, { ...p, status: "review", decision: undefined }), ctx, `${p.name}'s request put back for review.`) : s;
}
export function cancelPlace(s: State, ctx: Context, who: string): State {
  const p = personById(s, who);
  if (!p || p.status === "cancelled") return s;
  let next = put(s, { ...p, status: "cancelled", saved: [] });
  next = { ...next, waits: Object.fromEntries(Object.entries(next.waits).map(([k, v]) => [k, v.filter((i) => i !== who)])) };
  for (const x of p.saved) if (find(s, x)?.reserve) next = fillWorkshop(next, ctx, x);
  return fillPlaces(note(next, ctx, `${p.name} cancelled their place.`), ctx, p.type);
}
/** Changing days drops sessions that no longer fit, and says which. */
export function setDays(s: State, ctx: Context, who: string, next: Day[]): Done<{ dropped: Session[] }> | Refused {
  const p = personById(s, who);
  if (!p) return { ok: false, why: "We couldn't find your registration" };
  if (!next.length) return { ok: false, why: "Keep at least one day, or cancel your place instead" };
  const dropped = planOf(s, p.saved).filter((x) => !next.includes(x.day));
  let state = put(s, { ...p, days: dayIds.filter((d) => next.includes(d)), saved: p.saved.filter((x) => !dropped.some((d) => d.id === x)) });
  for (const d of dropped) if (d.reserve) state = fillWorkshop(state, ctx, d.id);
  return { ok: true, state, dropped };
}
export function recover(s: State, ctx: Context, email: string): State {
  const p = everyone(s).find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.status !== "cancelled");
  return p ? send(s, ctx, p.name, "Your summit link", `Here's your way back in. Your code is ${showCode(p.code)}.`, `/nexus/me?code=${p.code}`) : s;
}
export function publish(s: State, ctx: Context, title: string, text: string, urgent: boolean): Done | Refused {
  if (!title.trim() || !text.trim()) return { ok: false, why: !title.trim() ? "Give the announcement a heading" : "Write the announcement" };
  const twin = s.notices.find((x) => x.title === title.trim() && x.text === text.trim());
  if (twin) return { ok: false, why: "You've already sent exactly this announcement" };
  const n = everyone(s).filter((p) => p.status === "confirmed").length;
  let next: State = { ...s, notices: [{ id: id("n", ctx), at: ctx.now, title: title.trim(), text: text.trim(), ...(urgent && { urgent }) }, ...s.notices] };
  next = send(next, ctx, count(n, "confirmed person", "confirmed people"), title.trim(), text.trim(), "/nexus/me");
  return { ok: true, state: note(next, ctx, `Announcement sent: ${title.trim()}.`) };
}
export function updateSpeaker(s: State, ctx: Context, who: string, patch: Partial<Speaker>, finished?: Task): State {
  const x = s.speakers.find((y) => y.id === who);
  if (!x) return s;
  const done = finished && !x.done.includes(finished) ? [...x.done, finished] : x.done;
  return note({ ...s, speakers: s.speakers.map((y) => (y.id === who ? { ...y, ...patch, done } : y)) }, ctx, `${x.name} updated ${finished ? { bio: "their biography", headshot: "their photo", slides: "their slides", needs: "their stage needs" }[finished] : "their details"}.`);
}
export function message(s: State, ctx: Context, who: string, text: string): State {
  const x = s.speakers.find((y) => y.id === who);
  if (!x || !text.trim()) return s;
  return { ...s, speakers: s.speakers.map((y) => (y.id === who ? { ...y, notes: [...y.notes, { at: ctx.now, from: ctx.who, text: text.trim() }] } : y)) };
}
export function remindSpeakers(s: State, ctx: Context): State {
  const late = s.speakers.filter((x) => !x.done.includes("slides"));
  let next = s;
  for (const x of late) next = message(next, ctx, x.id, "A gentle reminder: we still need your slides. The stage team loads them the day before you speak.");
  next = send(next, ctx, list(late.map((x) => x.name)), "We still need your slides", "The stage team loads them the day before you speak. You can upload them in your speaker portal.", "/nexus/speaker");
  return note(next, ctx, `Slide reminder sent to ${count(late.length, "speaker")}.`);
}
export function updateCompany(s: State, ctx: Context, who: string, patch: Partial<Company>): State {
  const c = s.companies.find((x) => x.id === who);
  return c ? note({ ...s, companies: s.companies.map((x) => (x.id === who ? { ...x, ...patch } : x)) }, ctx, `${c.name} updated its profile.`) : s;
}
/** An exhibitor scans a badge. Details are only kept if that person has said yes. */
export function scanLead(s: State, ctx: Context, company: string, raw: string): Done<{ person: Person }> | Refused {
  const c = s.companies.find((x) => x.id === company), p = personByCode(s, raw);
  if (!c) return { ok: false, why: "We couldn't find your company" };
  if (!raw.trim()) return { ok: false, why: "Type the code printed under the QR code on their pass" };
  if (!p || p.status !== "confirmed") return { ok: false, why: "That code isn't on a valid pass. Check it and try again" };
  if (c.leads.some((l) => l.person === p.id)) return { ok: false, why: `${p.name} is already on your list` };
  if (!p.share) return { ok: false, why: "This visitor has chosen not to share their details. You can ask them to turn sharing on in their portal, or swap cards" };
  return { ok: true, person: p, state: { ...s, companies: s.companies.map((x) => (x.id === company ? { ...x, leads: [{ person: p.id, at: ctx.now, note: "" }, ...x.leads] } : x)) } };
}
/** Someone who changes their mind disappears from every exhibitor's list as well. */
export const setSharing = (s: State, who: string, share: boolean): State => { const next = patchPerson(s, who, { share }); return share ? next : { ...next, companies: next.companies.map((c) => ({ ...c, leads: c.leads.filter((l) => l.person !== who) })) }; };
/** An introduction goes through the summit, so neither person's email address is given away. */
export function sayHello(s: State, ctx: Context, from: string, to: string): Done | Refused {
  const a = personById(s, from), b = personById(s, to);
  if (!a || !b || !b.open || b.status !== "confirmed") return { ok: false, why: "This person isn't taking introductions any more" };
  if (!a.open) return { ok: false, why: "Switch on introductions for yourself first, so they can see who's asking" };
  if (a.greeted?.includes(to)) return { ok: false, why: `You've already said hello to ${b.name}` };
  return { ok: true, state: send(put(s, { ...a, greeted: [...(a.greeted ?? []), to] }), ctx, b.name, `${a.name} would like to meet you`, `${a.name}, ${a.role ? `${a.role}, ` : ""}${a.org}.${a.lookingFor ? ` Looking for: ${a.lookingFor}` : ""} Reply through the summit if you'd like to. Your email address hasn't been shared.`, "/nexus/me#people") };
}
export function checkIn(s: State, ctx: Context, who: string, day: Day, here: boolean): State {
  const p = personById(s, who);
  if (!p || p.came.includes(day) === here) return s;
  return note(put(s, { ...p, came: here ? [...p.came, day].sort() : p.came.filter((d) => d !== day) }), ctx, `${p.name} ${here ? "marked as here" : "marked as not here"} on ${days[day].long}.`);
}

/** Spreadsheets run formulas that start with these characters, so names and notes are made harmless first. */
const cell = (v: unknown) => { const t = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replaceAll('"', '""')}"`; };
export const csv = (rows: unknown[][]) => "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
