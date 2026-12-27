import { seedState } from "./data.ts";
import { access, areas, clock, dayLong, event, first, fromNow, minutes, lower, money, owns, people, roles, rooms, roomIds, seesMoney, sessionAt, short, span, stamp, zones, type Area, type Delivery, type Dept, type Person, type Role, type Room, type Session, type State, type Status, type Task, type Zone } from "./model.ts";

export { seedState };
export type Result = { ok: true; state: State; note?: string } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });
const say = (s: State, who: Person | "System", text: string): State => ({ ...s, log: [{ at: s.now, who: who === "System" ? "Control Room" : people[who].name, text }, ...s.log].slice(0, 80) });

/* ---------- Who sees what ---------- */

const ownTask = (role: Role, t: Task) => { const me = roles[role].person; return role === "registration" ? t.dept === "Registration" : role === "finance" ? t.dept === "Finance" : t.owner === me; };
export const tasksFor = (s: State, role: Role) => { const a = access(role, "team"); return a === "own" ? s.tasks.filter((t) => ownTask(role, t)) : a ? s.tasks : []; };
export const vendorsFor = (s: State, role: Role) => { const a = access(role, "vendors"); return a === "own" ? s.vendors.filter((v) => v.coordinator === roles[role].person) : a ? s.vendors : []; };
export const canChangeTask = (role: Role, t: Task) => { const a = access(role, "team"); return a === "edit" || (a === "own" && ownTask(role, t)); };
const canChangeVendor = (s: State, role: Role, vendor: string) => { const a = access(role, "vendors"); return a === "edit" || (a === "own" && s.vendors.find((v) => v.id === vendor)?.coordinator === roles[role].person); };

/* ---------- The chain of what waits for what ---------- */

const task = (s: State, id: string) => s.tasks.find((t) => t.id === id);
const delivery = (s: State, id: string) => s.deliveries.find((d) => d.id === id);
export const vendor = (s: State, id: string) => s.vendors.find((v) => v.id === id)!;
export const nameOf = (s: State, id: string) => task(s, id)?.title ?? (delivery(s, id) ? `${delivery(s, id)!.what} from ${vendor(s, delivery(s, id)!.vendor).name}` : id);
/** What a task is still waiting for. */
export const waitingOn = (s: State, t: Task) => (t.after ?? []).filter((id) => { const d = delivery(s, id); return d ? d.status !== "delivered" : task(s, id)?.status !== "done"; });
/** Everything that can't start until this is finished, nearest first. */
export function downstream(s: State, id: string): Task[] {
  const out: Task[] = [], seen = new Set<string>([id]);
  for (let queue = [id]; queue.length; ) { const at = queue.shift()!; for (const t of s.tasks) if (t.after?.includes(at) && !seen.has(t.id)) { seen.add(t.id); out.push(t); queue.push(t.id); } }
  return out;
}
/**
 * The earliest each open task can finish, given what it waits for. It assumes crews carry on through the night,
 * so it shows the best case: if this says something slips, it slips.
 */
export function forecast(s: State, late: Record<string, number> = {}) {
  const memo = new Map<string, number>();
  const ready = (id: string): number => {
    if (memo.has(id)) return memo.get(id)!;
    memo.set(id, s.now); // guards against a loop in the data
    const d = delivery(s, id), t = task(s, id);
    const at = d ? (d.status === "delivered" ? -Infinity : d.due + (late[id] ?? 0)) : !t || t.status === "done" ? -Infinity : Math.max(s.now, ...(t.after ?? []).map(ready)) + t.hours;
    memo.set(id, at);
    return at;
  };
  return ready;
}
const sessionsNeeding = (s: State, ids: Set<string>) => s.sessions.filter((x) => !x.cancelled && x.needs?.some((n) => ids.has(n)));

/* ---------- The programme ---------- */

export const speaker = (s: State, id: string) => s.speakers.find((p) => p.id === id)!;
const overlap = (a: Session, b: Session) => a.day === b.day && a.start < b.end && b.start < a.end;
export const whenText = (x: Session) => `${event.days[x.day].split(" ")[0]} ${minutes(x.start)}`;
/** Rooms with nothing else on at that time. */
export const freeRooms = (s: State, x: Session) => roomIds.filter((r) => !s.sessions.some((o) => o.id !== x.id && !o.cancelled && o.room === r && overlap(o, x)));

/* ---------- Alerts: few, ranked, and each one says what to do ---------- */

export type Do =
  | { kind: "confirm" | "remind" | "received"; delivery: string }
  | { kind: "status"; task: string; status: Status }
  | { kind: "room"; session: string; room: Room }
  | { kind: "told"; session: string }
  | { kind: "slides"; speaker: string }
  | { kind: "swap"; device: string }
  | { kind: "waitlist"; category: string }
  | { kind: "link"; href: string };
export type Alert = { id: string; level: 1 | 2 | 3; by: number; what: string; why: string; owner: Person; areas: Area[]; zone?: Zone; actions: { label: string; area: Area; run: Do }[] };

/** Tasks that exist only to fix something an alert already describes. Fixing the cause finishes the task. */
const covered = { "t-slides": "imani", "t-room": "s-change", "t-scan": "sc-7", "t-contract": "sentinel", "t-chase": "d-led" } as const;
const finish = (s: State, id: keyof typeof covered): State => ({ ...s, tasks: s.tasks.map((t) => (t.id === id && t.status !== "done" ? { ...t, status: "done" as const } : t)) });
const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const quote = (t: string) => `"${t}"`;

export function alerts(s: State): Alert[] {
  const out: Alert[] = [], hidden = new Set<string>();
  const perDay = Math.round((s.categories.reduce((n, c) => n + c.taken, 0) - 3719) / 7);

  for (const d of s.deliveries) {
    if (d.status !== "unconfirmed" || d.due - s.now > 30) continue;
    const v = vendor(s, d.vendor), next = downstream(s, d.id), hit = sessionsNeeding(s, new Set(next.map((t) => t.id)));
    const slack = Math.min(...next.map((t) => t.due - t.hours - d.due).concat(Infinity));
    out.push({ id: `delivery-${d.id}`, level: d.due - s.now < 8 ? 1 : 2, by: d.due, what: `${v.name} hasn't confirmed the ${short(d.what)}`, zone: d.zone, owner: v.coordinator, areas: ["vendors"],
      why: `It's due ${dayLong(d.due)} at ${clock(d.due)}, ${fromNow(d.due, s.now)}.${next[0] ? ` ${quote(next[0].title)} can't start without it${Number.isFinite(slack) ? ` and has ${slack > 0 ? `${span(slack)} to spare` : "no time to spare"}` : ""}.` : ""}${hit[0] ? ` ${quote(hit[0].title)} is at the end of that chain.` : ""}`,
      actions: [{ label: "They've confirmed", area: "vendors", run: { kind: "confirm", delivery: d.id } }, { label: d.reminded ? "Log another call" : "Log a call to them", area: "vendors", run: { kind: "remind", delivery: d.id } }, { label: "What if it's late?", area: "whatif", run: { kind: "link", href: `/control-room/what-if?kind=late&delivery=${d.id}` } }] });
    if (d.id === "d-led") hidden.add("t-chase");
  }

  for (const p of s.speakers) {
    if (p.slides !== "missing") continue;
    const next = s.sessions.filter((x) => !x.cancelled && x.speakers.includes(p.id)).sort((a, b) => sessionAt(a) - sessionAt(b))[0];
    if (!next || sessionAt(next) - s.now > 72) continue;
    const chase = task(s, "t-slides"), late = p.id === "imani" && chase && chase.due < s.now;
    out.push({ id: `slides-${p.id}`, level: late ? 1 : 2, by: chase?.due ?? sessionAt(next) - 24, what: `${p.name} hasn't sent her slides`, owner: "hana", areas: ["programme"], zone: next.room ? rooms[next.room].zone : undefined,
      why: `She gives ${quote(next.title)} on ${whenText(next)} to ${next.expected.toLocaleString("en-GB")} people. The rehearsal and the interpreters both need the slides first${late ? `, and they were due ${span(s.now - chase.due)} ago` : ""}.`,
      actions: [{ label: "Slides received", area: "programme", run: { kind: "slides", speaker: p.id } }, { label: "What if she can't come?", area: "whatif", run: { kind: "link", href: `/control-room/what-if?kind=speaker&speaker=${p.id}` } }] });
    if (p.id === "imani") hidden.add("t-slides");
  }

  for (const v of s.vendors) {
    if (v.agreement !== "waiting" || v.starts - s.now > 48) continue;
    const e = s.expenses.find((x) => x.vendor === v.id && x.state === "waiting");
    out.push({ id: `agreement-${v.id}`, level: 1, by: task(s, "t-contract")?.due ?? v.starts, what: `The ${lower(v.service).replace(" and stewards", "")} contract isn't signed`, owner: "daniel", areas: ["budget", "vendors"], zone: v.zone,
      why: `${owns(v.name)} team is due on site ${dayLong(v.starts)} at ${clock(v.starts)} and won't come without a signed contract. Doors can't open without stewards.`,
      actions: [...(e ? [{ label: "Review the request", area: "budget" as const, run: { kind: "link" as const, href: `/control-room/budget#${e.id}` } }] : []), { label: "Open the supplier", area: "vendors", run: { kind: "link", href: `/control-room/vendors?open=${v.id}` } }] });
    hidden.add("t-contract");
  }

  for (const x of s.sessions) {
    if (x.cancelled) continue;
    if (!x.room) {
      const free = freeRooms(s, x), fits = free.filter((r) => rooms[r].seats >= x.expected);
      out.push({ id: `room-${x.id}`, level: 2, by: task(s, "t-room")?.due ?? sessionAt(x) - 24, what: `${quote(x.title)} has no room`, owner: "hana", areas: ["programme"],
        why: `${x.expected} people are expected on ${whenText(x)}, and the programme can't be published until it has a room. ${fits.length ? `${list(fits.map((r) => rooms[r].name))} ${fits.length > 1 ? "are" : "is"} free then and big enough.` : free.length ? `${list(free.map((r) => rooms[r].name))} ${free.length > 1 ? "are" : "is"} free then, but too small.` : "No room is free at that time."}`,
        actions: [...(fits.length ? fits : free).map((r) => ({ label: `Put it in ${rooms[r].name}`, area: "programme" as const, run: { kind: "room" as const, session: x.id, room: r } })), { label: "Open the programme", area: "programme", run: { kind: "link", href: `/control-room/programme?open=${x.id}` } }] });
      if (x.id === "s-change") hidden.add("t-room");
    }
    if (x.change && !x.change.told)
      out.push({ id: `change-${x.id}`, level: 2, by: sessionAt(x) - 36, what: `${quote(x.title.replace(/^Keynote: /, ""))} moved from ${x.change.was} to ${minutes(x.start)}`, owner: "omar", areas: ["programme"], zone: x.room ? rooms[x.room].zone : undefined,
        why: `${first(x.change.by)} changed it on ${dayLong(x.change.at)} at ${clock(x.change.at)}. The stage crew, the shuttle timetable and the interpreters are still working to ${x.change.was}, and ${x.expected.toLocaleString("en-GB")} people are expected.`,
        actions: [{ label: "The teams have been told", area: "programme", run: { kind: "told", session: x.id } }, { label: "Open the session", area: "programme", run: { kind: "link", href: `/control-room/programme?open=${x.id}` } }] });
  }

  for (const d of s.devices) {
    if (d.state !== "failed") continue;
    const spare = s.devices.find((x) => x.state === "spare");
    out.push({ id: `device-${d.id}`, level: 2, by: task(s, "t-scan")?.due ?? event.doors - 24, what: `${d.name} failed its test`, owner: "priya", areas: ["guests"], zone: d.zone,
      why: `Registration needs 12 working scanners when doors open on Thursday at 09:00. ${spare ? `${spare.name} is a spare, charged and backstage.` : "There's no spare left, so LinkUp Networks needs to send one."}`,
      actions: [...(spare ? [{ label: `Swap in ${lower(spare.name)}`, area: "guests" as const, run: { kind: "swap" as const, device: d.id } }] : []), { label: "Open check-in", area: "guests", run: { kind: "link", href: "/control-room/guests#devices" } }] });
    if (d.id === "sc-7") hidden.add("t-scan");
  }

  for (const c of s.categories) {
    const left = c.places - c.taken;
    if (c.waitlist || c.taken / c.places < 0.95) continue;
    out.push({ id: `places-${c.id}`, level: 2, by: s.now + (left / Math.max(perDay, 1)) * 24, what: `${c.name.replace(/s$/, "")} places are ${Math.floor((c.taken / c.places) * 100)}% taken`, owner: "priya", areas: ["guests"], zone: "registration",
      why: `${left} places are left and about ${perDay} people a day have registered this week. At that rate they run out before doors open, and people who register after that are turned away at the gate.`,
      actions: [{ label: "Open a waiting list", area: "guests", run: { kind: "waitlist", category: c.id } }, { label: "What if more people come?", area: "whatif", run: { kind: "link", href: "/control-room/what-if?kind=surge" } }] });
  }

  for (const t of s.tasks) {
    if (t.status === "done" || hidden.has(t.id)) continue;
    const late = t.due < s.now, soon = t.critical && t.status === "todo" && t.due - s.now < 6;
    if (!late && !soon && t.status !== "blocked") continue;
    const next = downstream(s, t.id), wait = waitingOn(s, t);
    out.push({ id: `task-${t.id}`, level: t.critical && late ? 1 : 2, by: t.due, what: late ? `${quote(t.title)} is ${span(s.now - t.due)} late` : t.status === "blocked" ? `${quote(t.title)} is blocked` : `${quote(t.title)} is due at ${clock(t.due)} and hasn't been started`, owner: t.owner, areas: ["team"], zone: t.zone,
      why: t.why ?? (next.length ? `${list(next.slice(0, 2).map((n) => quote(n.title)))}${next.length > 2 ? ` and ${next.length - 2} more` : ""} can't start until it's done.` : t.note ?? "Nothing else is waiting for it, but it was promised for today."),
      actions: [...(wait.length ? [] : [{ label: "Mark as done", area: "team" as const, run: { kind: "status" as const, task: t.id, status: "done" as const } }]), ...(t.status === "todo" ? [{ label: "Mark as started", area: "team" as const, run: { kind: "status" as const, task: t.id, status: "doing" as const } }] : []), { label: "Open the task", area: "team", run: { kind: "link", href: `/control-room/team?open=${t.id}` } }] });
  }

  const waiting = s.expenses.filter((e) => e.state === "waiting" && !(e.vendor && vendor(s, e.vendor).agreement === "waiting"));
  if (waiting.length)
    out.push({ id: "approvals", level: 3, by: s.now + 20, what: `${waiting.length} spending ${waiting.length > 1 ? "requests are" : "request is"} waiting for a decision`, owner: "daniel", areas: ["budget"],
      why: `${list(waiting.map((e) => `${money(e.amount)} for ${lower(e.what)}`))}. Nobody can order until they're decided.`,
      actions: [{ label: "Review them", area: "budget", run: { kind: "link", href: "/control-room/budget#requests" } }] });

  return out.sort((a, b) => a.level - b.level || a.by - b.by);
}

/** The alerts this role should act on. A vendor coordinator sees only her own suppliers; a volunteer sees only his own tasks. */
export function alertsFor(s: State, role: Role) {
  const mine = new Set(tasksFor(s, role).map((t) => `task-${t.id}`)), vendorsMine = new Set(vendorsFor(s, role).map((v) => v.id));
  return alerts(s)
    .filter((a) => a.areas.some((area) => { const acc = access(role, area); if (!acc || acc === "view") return false; if (acc === "edit") return true; return area === "team" ? mine.has(a.id) : area === "vendors" && s.deliveries.some((d) => `delivery-${d.id}` === a.id && vendorsMine.has(d.vendor)); }))
    .map((a) => ({ ...a, actions: a.actions.filter((x) => access(role, x.area) && (x.run.kind === "link" || access(role, x.area) !== "view")) }));
}
export const active = (s: State, list: Alert[]) => list.filter((a) => !(a.id in s.later));
export const setAside = (s: State, id: string, by: Person, what: string): State => say({ ...s, later: { ...s.later, [id]: s.now } }, by, `Set aside until tomorrow: ${what}.`);
export const bringBack = (s: State, id: string): State => { const later = { ...s.later }; delete later[id]; return { ...s, later }; };
export const take = (s: State, id: string, by: Person, what: string): State => (s.taken[id] === by ? s : say({ ...s, taken: { ...s.taken, [id]: by } }, by, `Took charge of: ${what}.`));

/* ---------- Changes ---------- */

export function setStatus(s: State, id: string, status: Status, role: Role, note?: string): Result {
  const t = task(s, id), by = roles[role].person;
  if (!t) return fail("That task isn't here any more.");
  if (!canChangeTask(role, t)) return fail(`${roles[role].name}s can't change this task. It belongs to ${people[t.owner].name}.`);
  if (t.status === status) return { ok: true, state: s };
  const wait = waitingOn(s, t);
  if (status === "done" && wait.length) return fail(`This can't be finished yet. It's waiting for ${list(wait.map((w) => quote(nameOf(s, w))))}.`);
  if (status === "blocked" && !note?.trim()) return fail("Say what's blocking it, so whoever can help knows.");
  const state = { ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, status, note: status === "blocked" ? note!.trim() : x.note } : x)) };
  return { ok: true, state: say(state, by, status === "done" ? `Finished ${quote(t.title)}.` : status === "blocked" ? `Marked ${quote(t.title)} as blocked: ${note!.trim()}` : status === "doing" ? `Started ${quote(t.title)}.` : `Moved ${quote(t.title)} back to "to do".`) };
}
export function assign(s: State, id: string, owner: Person, role: Role): Result {
  const t = task(s, id);
  if (!t) return fail("That task isn't here any more.");
  if (access(role, "team") !== "edit") return fail("Only the director and the operations manager can hand a task to someone else.");
  if (t.owner === owner) return { ok: true, state: s };
  return { ok: true, state: say({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, owner } : x)) }, roles[role].person, `Gave ${quote(t.title)} to ${people[owner].name}.`) };
}
export type Draft = { title: string; dept: Dept; owner: Person; due: number; hours: number; zone?: Zone; critical?: boolean };
export function addTasks(s: State, drafts: Draft[], role: Role, from: string): Result {
  if (access(role, "team") !== "edit") return fail("Only the director and the operations manager can add tasks for other people.");
  const fresh = drafts.filter((d) => !s.tasks.some((t) => t.title === d.title && t.status !== "done"));
  if (!fresh.length) return fail("Those tasks are already on the board.");
  const made = fresh.map((d, i) => ({ ...d, id: `t-new-${s.tasks.length + i}`, status: "todo" as const, made: from }));
  return { ok: true, state: say({ ...s, tasks: [...s.tasks, ...made] }, roles[role].person, `Added ${made.length} ${made.length > 1 ? "tasks" : "task"} from a what-if: ${from}`) };
}

export function act(s: State, run: Do, role: Role): Result {
  const by = roles[role].person;
  switch (run.kind) {
    case "status": return setStatus(s, run.task, run.status, role);
    case "confirm": case "remind": case "received": {
      const d = delivery(s, run.delivery);
      if (!d) return fail("That delivery isn't here any more.");
      if (!canChangeVendor(s, role, d.vendor)) return fail(`This supplier is looked after by ${people[vendor(s, d.vendor).coordinator].name}.`);
      const v = vendor(s, d.vendor).name, change = (patch: Partial<Delivery>) => ({ ...s, deliveries: s.deliveries.map((x) => (x.id === d.id ? { ...x, ...patch } : x)) });
      if (run.kind === "remind") return { ok: true, state: say(change({ reminded: (d.reminded ?? 0) + 1 }), by, `Called ${v} about the ${lower(d.what)}. Still not confirmed.`) };
      if (run.kind === "received") return d.status === "delivered" ? { ok: true, state: s } : { ok: true, state: say(change({ status: "delivered" }), by, `${d.what} arrived from ${v}.`) };
      if (d.status !== "unconfirmed") return { ok: true, state: s };
      const state = say(change({ status: "confirmed" }), by, `${v} confirmed the ${lower(d.what)} for ${stamp(d.due)}.`);
      return { ok: true, state: d.id === covered["t-chase"] ? finish(state, "t-chase") : state };
    }
    case "room": return assignRoom(s, run.session, run.room, role);
    case "told": {
      const x = s.sessions.find((o) => o.id === run.session);
      if (!x?.change || x.change.told) return { ok: true, state: s };
      if (access(role, "programme") !== "edit") return fail("Only the programme and operations teams can do this.");
      return { ok: true, state: say({ ...s, sessions: s.sessions.map((o) => (o.id === x.id ? { ...o, change: { ...x.change!, told: true } } : o)) }, by, `Told the stage crew, shuttles and interpreters that ${quote(x.title)} now starts at ${minutes(x.start)}.`) };
    }
    case "slides": {
      const p = s.speakers.find((o) => o.id === run.speaker);
      if (!p || p.slides === "received") return { ok: true, state: s };
      if (access(role, "programme") !== "edit") return fail("Only the programme and operations teams can do this.");
      const state = say({ ...s, speakers: s.speakers.map((o) => (o.id === p.id ? { ...o, slides: "received" as const } : o)) }, by, `Received ${p.name}'s slides.`);
      return { ok: true, state: p.id === covered["t-slides"] ? finish(state, "t-slides") : state };
    }
    case "swap": {
      const d = s.devices.find((o) => o.id === run.device), spare = s.devices.find((o) => o.state === "spare");
      if (!d || d.state !== "failed") return { ok: true, state: s };
      if (access(role, "guests") !== "edit") return fail("Only the registration lead and the director can change the check-in kit.");
      if (!spare) return fail("There's no spare scanner left. Ask LinkUp Networks for a replacement.");
      const state = say({ ...s, devices: s.devices.filter((o) => o.id !== d.id).map((o) => (o.id === spare.id ? { ...o, state: "ready" as const } : o)) }, by, `Swapped ${spare.name} in for ${d.name}, which goes back to LinkUp Networks.`);
      return { ok: true, state: s.devices.some((o) => o.state === "failed" && o.id !== d.id) ? state : finish(state, "t-scan") };
    }
    case "waitlist": {
      const c = s.categories.find((o) => o.id === run.category);
      if (!c || c.waitlist) return { ok: true, state: s };
      if (access(role, "guests") !== "edit") return fail("Only the registration lead and the director can change registration.");
      return { ok: true, state: say({ ...s, categories: s.categories.map((o) => (o.id === c.id ? { ...o, waitlist: true } : o)) }, by, `Opened a waiting list for ${lower(c.name)}. New registrations join the queue once the places are gone.`) };
    }
    case "link": return { ok: true, state: s };
  }
}

export function assignRoom(s: State, id: string, room: Room | null, role: Role): Result {
  const x = s.sessions.find((o) => o.id === id);
  if (!x) return fail("That session isn't here any more.");
  if (access(role, "programme") !== "edit") return fail("Only the programme and operations teams can change the programme.");
  if (x.room === room) return { ok: true, state: s };
  if (room) { const clash = s.sessions.find((o) => o.id !== id && !o.cancelled && o.room === room && overlap(o, x)); if (clash) return fail(`${rooms[room].name} already has ${quote(clash.title)} from ${minutes(clash.start)} to ${minutes(clash.end)}.`); }
  const state = say({ ...s, sessions: s.sessions.map((o) => (o.id === id ? { ...o, room } : o)) }, roles[role].person, room ? `Put ${quote(x.title)} in ${rooms[room].name}.` : `Took ${quote(x.title)} out of ${rooms[x.room!].name}.`);
  const done = id === covered["t-room"] && room ? finish(state, "t-room") : state;
  return { ok: true, state: done, note: room && rooms[room].seats < x.expected ? `${rooms[room].name} seats ${rooms[room].seats}, and ${x.expected} are expected.` : undefined };
}

export function decide(s: State, id: string, approve: boolean, role: Role, reason?: string): Result {
  const e = s.expenses.find((x) => x.id === id);
  if (!e) return fail("That request isn't here any more.");
  if (!seesMoney(role)) return fail("Only the finance lead and the director can decide on spending.");
  if (e.state !== "waiting") return fail(`This was already ${e.state}.`);
  if (!approve && !reason?.trim()) return fail(`Say why, so ${first(e.asked)} knows what to do next.`);
  let state: State = { ...s, expenses: s.expenses.map((x) => (x.id === id ? { ...x, state: approve ? "approved" as const : "declined" as const, note: approve ? x.note : reason!.trim() } : x)), lines: approve ? s.lines.map((l) => (l.id === e.budget ? { ...l, committed: l.committed + e.amount } : l)) : s.lines };
  const v = e.vendor ? vendor(s, e.vendor) : undefined;
  if (approve && v?.agreement === "waiting") { state = { ...state, vendors: state.vendors.map((x) => (x.id === v.id ? { ...x, agreement: "signed" as const } : x)) }; if (v.id === covered["t-contract"]) state = finish(state, "t-contract"); }
  return { ok: true, state: say(state, roles[role].person, approve ? `Approved ${money(e.amount)} for ${lower(e.what)}${v?.agreement === "waiting" ? `, and signed ${owns(v.name)} contract` : ""}.` : `Declined ${money(e.amount)} for ${lower(e.what)}: ${reason!.trim()}`) };
}
/** What's left in a budget line once everything waiting is counted. */
export const room = (s: State, line: string) => { const l = s.lines.find((x) => x.id === line)!; return l.plan - l.committed; };

/* ---------- The numbers on the front page ---------- */

export function summary(s: State) {
  const open = s.tasks.filter((t) => t.status !== "done"), places = s.categories.reduce((n, c) => n + c.places, 0), taken = s.categories.reduce((n, c) => n + c.taken, 0);
  const plan = s.lines.reduce((n, l) => n + l.plan, 0), committed = s.lines.reduce((n, l) => n + l.committed, 0), spent = s.lines.reduce((n, l) => n + l.spent, 0);
  return { tasks: s.tasks.length, done: s.tasks.length - open.length, late: open.filter((t) => t.due < s.now).length, blocked: open.filter((t) => t.status === "blocked").length, deliveries: s.deliveries.length, arrived: s.deliveries.filter((d) => d.status === "delivered").length, unconfirmed: s.deliveries.filter((d) => d.status === "unconfirmed").length, places, taken, plan, committed, spent, toDoors: event.doors - s.now };
}
/** What falls due next, tasks and deliveries together. */
export function deadlines(s: State, role: Role, hours = 30) {
  const v = new Set(vendorsFor(s, role).map((x) => x.id));
  return [
    ...tasksFor(s, role).filter((t) => t.status !== "done" && t.due - s.now <= hours).map((t) => ({ id: t.id, at: t.due, text: t.title, who: people[t.owner].name, kind: "task" as const, late: t.due < s.now })),
    ...s.deliveries.filter((d) => v.has(d.vendor) && d.status !== "delivered" && d.due - s.now <= hours).map((d) => ({ id: d.id, at: d.due, text: `${d.what} arrives`, who: vendor(s, d.vendor).name, kind: "delivery" as const, late: d.due < s.now })),
  ].sort((a, b) => a.at - b.at);
}
export function zoneStatus(s: State, zone: Zone) {
  const open = s.tasks.filter((t) => t.zone === zone && t.status !== "done"), due = s.deliveries.filter((d) => d.zone === zone && d.status !== "delivered"), raised = alerts(s).filter((a) => a.zone === zone && !(a.id in s.later));
  const next = s.sessions.filter((x) => !x.cancelled && x.room && rooms[x.room].zone === zone).sort((a, b) => sessionAt(a) - sessionAt(b))[0];
  const level: "act" | "watch" | "clear" = raised.some((a) => a.level === 1) ? "act" : raised.length ? "watch" : "clear";
  return { level, open, due, raised, next, team: [...new Set(open.map((t) => t.owner))], late: open.filter((t) => t.due < s.now).length };
}
export const levelText = { act: "Needs action", watch: "Keep an eye on it", clear: "On track" } as const;

/* ---------- What if? Follows what's already recorded. It doesn't predict anything. ---------- */

export type Scenario = { kind: "speaker"; speaker: string } | { kind: "zone"; zone: Zone; day: 0 | 1 | 2 } | { kind: "late"; delivery: string; hours: number } | { kind: "surge"; percent: number } | { kind: "behind"; session: string; minutes: number };
export type Impact = { title: string; headline: string; calm: boolean; facts: string[]; sessions: { id: string; text: string }[]; tasks: { id: string; text: string }[]; people: Person[]; vendors: string[]; zones: Zone[]; steps: Draft[] };

export function whatIf(s: State, sc: Scenario): Impact {
  const out: Impact = { title: "", headline: "", calm: false, facts: [], sessions: [], tasks: [], people: [], vendors: [], zones: [], steps: [] };
  const who = (...p: Person[]) => { for (const x of p) if (!out.people.includes(x)) out.people.push(x); };
  const where = (z?: Zone) => { if (z && !out.zones.includes(z)) out.zones.push(z); };
  const live = s.sessions.filter((x) => !x.cancelled);

  if (sc.kind === "speaker") {
    const p = speaker(s, sc.speaker), hers = live.filter((x) => x.speakers.includes(p.id));
    out.title = `${p.name} can't come`;
    for (const x of hers) {
      const alone = x.speakers.length === 1, others = x.speakers.filter((o) => o !== p.id).map((o) => speaker(s, o).name);
      out.sessions.push({ id: x.id, text: alone ? `Has no speaker. ${x.expected.toLocaleString("en-GB")} people are expected.` : `Goes ahead with ${list(others)}, one voice short.` });
      where(x.room ? rooms[x.room].zone : undefined);
      for (const n of x.needs ?? []) { const t = task(s, n); if (t && t.status !== "done" && /rehears/i.test(t.title)) { out.tasks.push({ id: t.id, text: alone ? "Needs a new speaker before it can happen." : "Goes ahead without her." }); who(t.owner); } }
      if (alone) out.steps.push({ title: `Find a replacement for ${quote(x.title.replace(/^.*?: /, ""))}`, dept: "Programme", owner: "hana", due: Math.min(sessionAt(x) - 20, s.now + 6), hours: 3, critical: true, zone: x.room ? rooms[x.room].zone : undefined });
    }
    const chase = s.tasks.find((t) => t.status !== "done" && t.title.includes(p.name));
    if (chase) out.tasks.push({ id: chase.id, text: "No longer needed." });
    const others = s.speakers.filter((o) => o.id !== p.id && !hers.some((x) => live.some((y) => y.id !== x.id && y.speakers.includes(o.id) && overlap(x, y))) && o.arrives < Math.min(...hers.map((x) => sessionAt(x)).concat(Infinity)));
    who("hana", "omar", "marcus");
    const solo = hers.filter((x) => x.speakers.length === 1), seats = solo.reduce((n, x) => n + x.expected, 0);
    out.headline = !hers.length ? `${p.name} isn't in the programme, so nothing changes.` : solo.length ? `${solo.length} ${solo.length > 1 ? "sessions lose their" : "session loses its"} only speaker, with ${seats.toLocaleString("en-GB")} people expected.` : `${hers.length} ${hers.length > 1 ? "sessions go" : "session goes"} ahead one speaker short. Nothing has to be cancelled.`;
    out.calm = !solo.length;
    if (solo.length && others.length) out.facts.push(`Already on site and free at that time: ${list(others.slice(0, 3).map((o) => o.name))}.`);
    if (hers.length) { out.facts.push("The app, the printed signs and the interpreters' notes all name her."); out.steps.push({ title: `Tell guests and update the app: ${p.name} isn't speaking`, dept: "Programme", owner: "hana", due: s.now + 8, hours: 1 }, { title: `Take ${p.name} off the stage screens and signs`, dept: "Technical", owner: "marcus", due: s.now + 20, hours: 1, zone: "stage" }); }
  }

  if (sc.kind === "zone") {
    const z = zones[sc.zone], day = event.days[sc.day].split(" ")[0];
    out.title = `${z.name} can't be used on ${day}`;
    where(sc.zone);
    const lost = live.filter((x) => x.day === sc.day && x.room && rooms[x.room].zone === sc.zone);
    let homeless = 0;
    for (const x of lost) {
      const free = freeRooms(s, x).filter((r) => rooms[r].zone !== sc.zone), fits = free.filter((r) => rooms[r].seats >= x.expected);
      if (!fits.length) homeless++;
      out.sessions.push({ id: x.id, text: fits.length ? `Could move to ${rooms[fits[0]].name}, which is free and seats ${rooms[fits[0]].seats.toLocaleString("en-GB")}.` : free.length ? `${rooms[free[0]].name} is free but seats ${rooms[free[0]].seats}, and ${x.expected.toLocaleString("en-GB")} are expected.` : "No other room is free at that time." });
    }
    for (const t of s.tasks.filter((t) => t.zone === sc.zone && t.status !== "done")) { out.tasks.push({ id: t.id, text: `${people[t.owner].name}'s work here stops.` }); who(t.owner); }
    for (const d of s.deliveries.filter((d) => d.zone === sc.zone && d.status !== "delivered")) { if (!out.vendors.includes(d.vendor)) out.vendors.push(d.vendor); out.facts.push(`${d.what} from ${vendor(s, d.vendor).name} is due there ${stamp(d.due)} and needs somewhere else to go.`); }
    for (const v of s.vendors.filter((v) => v.zone === sc.zone)) if (!out.vendors.includes(v.id)) out.vendors.push(v.id);
    if (sc.zone === "registration") out.facts.push("Every guest comes in through here. Badge collection would need to move to another gate.");
    if (sc.zone === "catering") out.facts.push("Crew meals and the food court are both cooked here.");
    if (sc.zone === "logistics") out.facts.push("The generators are here. Every other zone takes its power from this yard.");
    who("omar", "chen");
    out.headline = lost.length ? `${lost.length} ${lost.length > 1 ? "sessions" : "session"} on ${day} ${lost.length > 1 ? "need" : "needs"} a new home${homeless ? homeless === lost.length ? ", and no other room is big enough for any of them" : `, and ${homeless} ${homeless > 1 ? "have" : "has"} nowhere big enough to go` : ". Each one has a room it could move to"}.` : `No sessions are at ${z.the} on ${day}. ${out.tasks.length} open ${out.tasks.length === 1 ? "task is" : "tasks are"} affected.`;
    out.calm = !homeless && !out.tasks.length;
    if (lost.length) out.steps.push({ title: `Agree new rooms for ${day}'s sessions at ${z.the}`, dept: "Programme", owner: "hana", due: s.now + 4, hours: 2, critical: true, zone: sc.zone }, { title: `Re-sign the routes away from ${z.the}`, dept: "Logistics", owner: "tom", due: s.now + 12, hours: 3, zone: sc.zone });
    out.steps.push({ title: `Walk ${z.the} with the safety officer and decide what can still open`, dept: "Operations", owner: "chen", due: s.now + 3, hours: 1, critical: true, zone: sc.zone });
  }

  if (sc.kind === "late") {
    const d = delivery(s, sc.delivery)!, v = vendor(s, d.vendor), before = forecast(s), after = forecast(s, { [d.id]: sc.hours }), chain = downstream(s, d.id);
    out.title = `${v.name} is ${span(sc.hours)} late with the ${short(d.what)}`;
    where(d.zone); out.vendors.push(v.id); who(v.coordinator);
    const slipped = new Set<string>();
    for (const t of chain) {
      const was = before(t.id), now = after(t.id);
      if (now <= was + 0.01) continue;
      const over = now - t.due;
      if (over > 0.01) { slipped.add(t.id); out.tasks.push({ id: t.id, text: `Can't finish before ${stamp(now)}. That's ${span(over)} after it's due.` }); who(t.owner); where(t.zone); }
      else out.tasks.push({ id: t.id, text: `Starts later but still finishes by ${stamp(now)}, with ${span(-over)} to spare.` });
    }
    for (const x of live) {
      const worst = Math.max(...(x.needs ?? []).map((n) => after(n)).concat(-Infinity));
      if (!(x.needs ?? []).some((n) => chain.some((t) => t.id === n))) continue;
      const gap = sessionAt(x) - worst;
      out.sessions.push({ id: x.id, text: gap < 0 ? `Starts ${span(-gap)} before the stage is ready.` : `Still safe. Everything it needs is done ${span(gap)} before it starts.` });
      if (gap < 0) slipped.add(x.id);
    }
    const hitSessions = out.sessions.filter((x) => slipped.has(x.id)).length, hitTasks = out.tasks.filter((t) => slipped.has(t.id)).length;
    out.headline = !chain.length ? "Nothing else is waiting for this delivery." : hitSessions ? `${hitTasks} ${hitTasks === 1 ? "task misses its" : "tasks miss their"} deadline, and the stage isn't ready when ${quote(s.sessions.find((x) => slipped.has(x.id))!.title)} begins.` : hitTasks ? `${hitTasks} ${hitTasks === 1 ? "task misses its" : "tasks miss their"} deadline, but the programme is safe.` : "The crew starts later, but every deadline still holds.";
    out.calm = !hitTasks && !hitSessions;
    out.facts.push(`It would arrive ${stamp(d.due + sc.hours)}, not ${stamp(d.due)}.`, "This assumes the crew carries on through the night, so it's the best case.");
    if (hitTasks) out.steps.push({ title: `Ask ${v.name} for a firm arrival time, in writing`, dept: "Logistics", owner: v.coordinator, due: s.now + 1, hours: 0.5, critical: true, zone: d.zone }, { title: `Book a second crew shift for ${quote(chain[0].title)}`, dept: chain[0].dept, owner: chain[0].owner, due: s.now + 4, hours: 1, zone: chain[0].zone });
    if (hitSessions) out.steps.push({ title: `Agree a fallback for the opening without the ${short(d.what)}`, dept: "Programme", owner: "hana", due: s.now + 6, hours: 1, critical: true, zone: d.zone });
  }

  if (sc.kind === "surge") {
    const grow = (n: number) => Math.round(n * (1 + sc.percent / 100)), total = s.categories.reduce((n, c) => n + c.taken, 0), badges = Number(s.deliveries.find((d) => d.id === "d-badges")?.what.match(/[\d,]+/)?.[0].replace(",", "") ?? 0) + (s.expenses.find((e) => e.id === "e-badges")?.state === "approved" ? 400 : 0);
    out.title = `${sc.percent}% more people register`;
    where("registration"); where("catering");
    const over = s.categories.filter((c) => grow(c.taken) > c.places);
    for (const c of over) out.facts.push(`${c.name}: ${grow(c.taken).toLocaleString("en-GB")} would want ${c.places.toLocaleString("en-GB")} places. ${(grow(c.taken) - c.places).toLocaleString("en-GB")} people would be turned away${c.waitlist ? " or join the waiting list" : ", and there's no waiting list"}.`);
    if (grow(total) > badges) out.facts.push(`${badges.toLocaleString("en-GB")} badges are ordered. ${grow(total).toLocaleString("en-GB")} people would need ${(grow(total) - badges).toLocaleString("en-GB")} more.`);
    for (const x of live) { if (!x.room) continue; const n = grow(x.expected), seats = rooms[x.room].seats; if (n > seats) { out.sessions.push({ id: x.id, text: `${n.toLocaleString("en-GB")} would want one of ${seats.toLocaleString("en-GB")} seats at ${rooms[x.room].the}.` }); where(rooms[x.room].zone); } }
    const numbers = task(s, "t-numbers");
    if (numbers && numbers.status !== "done") { out.tasks.push({ id: numbers.id, text: `The caterer would need ${grow(total).toLocaleString("en-GB")}, not ${total.toLocaleString("en-GB")}.` }); who(numbers.owner); }
    out.vendors.push("printworks", "saffron"); who("priya", "nadia");
    out.headline = over.length || out.sessions.length ? `${over.length} of ${s.categories.length} guest groups run out of places${out.sessions.length ? `, and ${out.sessions.length} ${out.sessions.length > 1 ? "sessions" : "session"} would be over capacity` : ""}.` : `Everyone still fits: ${grow(total).toLocaleString("en-GB")} people in ${s.categories.reduce((n, c) => n + c.places, 0).toLocaleString("en-GB")} places.`;
    out.calm = !over.length && !out.sessions.length && grow(total) <= badges;
    if (over.some((c) => !c.waitlist)) out.steps.push({ title: "Open waiting lists for the groups that are nearly full", dept: "Registration", owner: "priya", due: s.now + 3, hours: 0.5, zone: "registration" });
    if (grow(total) > badges) out.steps.push({ title: `Order ${(Math.ceil((grow(total) - badges) / 100) * 100).toLocaleString("en-GB")} more badges from PrintWorks Dubai`, dept: "Registration", owner: "priya", due: s.now + 5, hours: 0.5, zone: "registration" });
    if (out.sessions.length) out.steps.push({ title: "Set up an overflow screen for sessions that fill up", dept: "Technical", owner: "marcus", due: 24 + 18, hours: 3, zone: "expo" });
  }

  if (sc.kind === "behind") {
    const start = s.sessions.find((x) => x.id === sc.session)!, room = start.room, later = live.filter((x) => x.day === start.day && x.room === room && x.start >= start.start).sort((a, b) => a.start - b.start);
    out.title = `${quote(start.title)} runs ${sc.minutes} minutes over`;
    where(room ? rooms[room].zone : undefined);
    let push = sc.minutes, end = start.end + sc.minutes;
    const moved = new Map<string, number>();
    for (const x of later.slice(1)) {
      push = Math.max(0, end + 10 - x.start); // ten minutes to turn the room round
      if (!push) break;
      moved.set(x.id, push);
      out.sessions.push({ id: x.id, text: `Starts at ${minutes(x.start + push)}, not ${minutes(x.start)}.` });
      end = x.end + push;
    }
    for (const [id, by] of moved) {
      const x = s.sessions.find((o) => o.id === id)!;
      for (const p of x.speakers) for (const o of live) if (o.id !== id && o.day === x.day && o.room !== room && o.speakers.includes(p) && o.start >= x.start && o.start < x.end + by + 15) out.sessions.push({ id: o.id, text: `${speaker(s, p).name} would still be at ${rooms[room!].the} when this starts in ${o.room ? rooms[o.room].name : "its room"}.` });
    }
    const audience = live.filter((x) => x.day === start.day && x.room !== room && x.start >= start.end && x.start < start.end + sc.minutes);
    for (const x of audience) if (!out.sessions.some((o) => o.id === x.id)) out.sessions.push({ id: x.id, text: `Starts at ${minutes(x.start)} while ${start.expected.toLocaleString("en-GB")} people are still at ${rooms[room!].the}.` });
    who("omar", "marcus", "hana");
    out.headline = moved.size ? `${moved.size} later ${moved.size > 1 ? "sessions" : "session"} at ${rooms[room!].the} ${moved.size > 1 ? "start" : "starts"} late. The gaps in the day absorb the rest.` : `The next gap at ${rooms[room!].the} absorbs it. Nothing else moves.`;
    out.calm = !out.sessions.length;
    out.facts.push("Each room needs ten minutes between sessions to turn round.");
    if (moved.size) out.steps.push({ title: `Agree a hard stop for ${quote(start.title.replace(/^.*?: /, ""))} with the stage manager`, dept: "Technical", owner: "marcus", due: sessionAt(start) - 12, hours: 0.5, zone: room ? rooms[room].zone : undefined }, { title: "Write a shortened running order in case the morning overruns", dept: "Operations", owner: "omar", due: sessionAt(start) - 14, hours: 1, zone: "backstage" });
  }
  return out;
}
export const areaName = (a: Area) => areas[a];
