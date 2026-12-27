import { tables, type Alert, type Draft, type EventId, type Guest, type GuestAnswer, type Invitation, type Reply, type Role, type State } from "./model.ts";

/**
 * The guest-list rules. Every function takes the current state and returns a new one, and never touches the screen,
 * the clock or storage by itself. Moving to a real server means running these same rules inside a database transaction.
 */

export type Context = { now: string; who: string };
type Result = { ok: true; state: State; note?: string } | { ok: false; reason: string };

const letters = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // no 0, O, 1, I or L, so a code can be read out over the phone
export function newCode(random: () => number = secureRandom) {
  return Array.from({ length: 10 }, () => letters[Math.floor(random() * letters.length)]).join("");
}
function secureRandom() {
  return crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
}
/** Accepts a code however someone types it: spaces, dashes and lower case. */
export const cleanCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const showCode = (code: string) => `${code.slice(0, 5)}-${code.slice(5)}`;

let counter = 0;
const uid = (now: string) => `${Date.parse(now).toString(36)}-${(counter++).toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

export type Lookup = { status: "found"; invitation: Invitation } | { status: "replaced" } | { status: "unknown" };
export function findInvitation(state: State, raw: string): Lookup {
  const code = cleanCode(raw);
  const invitation = state.invitations.find((i) => i.code === code);
  if (invitation) return { status: "found", invitation };
  return { status: state.invitations.some((i) => i.oldCodes.includes(code)) ? "replaced" : "unknown" };
}

export type Status = "waiting" | "coming" | "partly" | "declined";
export function statusOf(invitation: Invitation): Status {
  if (!invitation.reply) return "waiting";
  const named = invitation.guests.filter((g) => !g.companion);
  const coming = named.filter((g) => goingTo(invitation, g).length);
  return coming.length === 0 ? "declined" : coming.length === named.length ? "coming" : "partly";
}
export const goingTo = (invitation: Invitation, guest: Guest): EventId[] => invitation.reply?.guests[guest.id]?.going ?? [];
export const guestName = (invitation: Invitation, guest: Guest) => guest.name || invitation.reply?.guests[guest.id]?.name || "Companion, not named yet";

export const blankAnswer = (guest: Guest): GuestAnswer => ({ going: null, name: guest.companion ? guest.name : undefined, diet: [], dietNote: "", access: "" });
export function draftFor(invitation: Invitation): Draft {
  const { reply } = invitation;
  return {
    guests: Object.fromEntries(invitation.guests.map((g) => [g.id, reply?.guests[g.id] ?? blankAnswer(g)])),
    travel: reply?.travel ?? { stay: "", arrives: "", flight: "", shuttle: false },
    message: reply?.message ?? "",
    song: reply?.song ?? "",
  };
}

export type FieldError = { field: string; message: string };
/** Says exactly what's missing, and refuses anything the invitation doesn't cover. */
export function checkDraft(invitation: Invitation, draft: Draft): FieldError[] {
  const errors: FieldError[] = [];
  const known = new Map(invitation.guests.map((g) => [g.id, g]));
  for (const id of Object.keys(draft.guests))
    if (!known.has(id)) errors.push({ field: "guests", message: allowance(invitation) });

  for (const guest of invitation.guests) {
    const answer = draft.guests[guest.id];
    const name = guest.name || "your guest";
    if (!answer || answer.going === null) {
      errors.push({ field: `going-${guest.id}`, message: guest.companion ? "Tell us whether you're bringing someone" : `Tell us whether ${name} can come` });
      continue;
    }
    if (answer.going.some((e) => !invitation.events.includes(e)))
      errors.push({ field: `going-${guest.id}`, message: `This invitation doesn't include everything chosen for ${name}` });
    if (guest.companion && answer.going.length && !answer.name?.trim())
      errors.push({ field: `name-${guest.id}`, message: "Add your guest's name, so we can welcome them properly" });
  }
  const children = invitation.guests.filter((g) => g.child && draft.guests[g.id]?.going?.length);
  for (const child of children) {
    const alone = draft.guests[child.id].going!.filter((e) => !invitation.guests.some((g) => !g.child && draft.guests[g.id]?.going?.includes(e)));
    if (alone.length) errors.push({ field: `going-${child.id}`, message: `${child.name} needs an adult from your invitation at everything they attend` });
  }
  return errors;
}

export function allowance(invitation: Invitation) {
  const named = invitation.guests.filter((g) => !g.companion).map((g) => g.name);
  const list = named.length > 1 ? `${named.slice(0, -1).join(", ")} and ${named.at(-1)}` : named[0];
  return invitation.guests.some((g) => g.companion)
    ? `Your invitation is for ${list}, plus one guest of your choice.`
    : `Your invitation is for ${list}. Space is limited, so we can't add anyone else here. If that's a problem, please talk to Naledi.`;
}

const same = (a: Draft, b: Draft) => JSON.stringify(pick(a)) === JSON.stringify(pick(b));
const pick = (d: Draft) => [Object.entries(d.guests).sort(([a], [b]) => a.localeCompare(b)).map(([id, g]) => [id, g.going && [...g.going].sort(), g.name ?? "", [...g.diet].sort(), g.dietNote, g.access]), d.travel.stay, d.travel.arrives, d.travel.flight, d.travel.shuttle, d.message, d.song];

/** Removes answers that no longer apply, such as a menu for somebody who isn't coming. */
function tidy(invitation: Invitation, draft: Draft): Draft {
  const anyone = invitation.guests.some((g) => draft.guests[g.id]?.going?.length);
  return {
    message: draft.message.trim(),
    song: anyone ? draft.song.trim() : "",
    travel: anyone ? { ...draft.travel, flight: draft.travel.flight.trim() } : { stay: "", arrives: "", flight: "", shuttle: false },
    guests: Object.fromEntries(
      invitation.guests.map((g) => {
        const a = draft.guests[g.id];
        return [g.id, a.going?.length ? { ...a, name: a.name?.trim(), dietNote: a.dietNote.trim(), access: a.access.trim() } : { ...blankAnswer(g), going: [] }];
      }),
    ),
  };
}

export type SendResult =
  | { ok: true; state: State; changed: boolean }
  | { ok: false; reason: "closed" | "missing" }
  | { ok: false; reason: "errors"; errors: FieldError[] }
  | { ok: false; reason: "conflict"; latest: Reply };

/**
 * Saves a reply. Sending the same answers twice changes nothing. If someone else in the household replied
 * after this form was opened, nothing is overwritten until the sender has seen the newer answers.
 */
export function sendReply(state: State, id: string, draft: Draft, seen: string | null, ctx: Context, byPlanner = false): SendResult {
  const invitation = state.invitations.find((i) => i.id === id);
  if (!invitation) return { ok: false, reason: "missing" };
  if (!state.repliesOpen && !byPlanner) return { ok: false, reason: "closed" };
  const errors = checkDraft(invitation, draft);
  if (errors.length) return { ok: false, reason: "errors", errors };

  const next = tidy(invitation, draft);
  const before = invitation.reply;
  if (before && same(before, next)) return { ok: true, state, changed: false };
  if (before && before.at !== seen) return { ok: false, reason: "conflict", latest: before };

  const what = describe(invitation, before, next);
  const alerts: Alert[] = [];
  const alert = (kind: Alert["kind"], text: string, why: string) => alerts.push({ id: uid(ctx.now), at: ctx.now, kind, invitation: id, what: text, why });

  const guests = invitation.guests.map((g) => {
    const was = before?.guests[g.id];
    const now = next.guests[g.id];
    const name = g.name || now.name || "Companion";
    if (was?.going?.length && !now.going?.length) alert("declined", `${name} can no longer come`, g.table ? `Their seat at ${tableName(g.table)} is free again` : "Catering numbers have changed");
    if (before && now.going?.length && dietText(was) !== dietText(now)) alert("diet", `${name}'s food needs changed to ${dietText(now) || "none"}`, "The caterer may have the old list");
    if (now.access && now.access !== was?.access) alert("access", `${name} has an access request`, "It may affect seating, transport or the route to the garden");
    // A seat is released as soon as its guest isn't coming to dinner.
    return g.table && !now.going?.includes("reception") ? { ...g, table: undefined } : g;
  });

  const reply: Reply = { ...next, at: ctx.now, by: ctx.who };
  const updated: Invitation = { ...invitation, guests, reply, past: before ? [before, ...invitation.past] : invitation.past };
  return {
    ok: true,
    changed: true,
    state: logged(
      {
        ...replace(state, updated),
        alerts: [...alerts, ...state.alerts],
        outbox: [
          {
            id: uid(ctx.now), at: ctx.now, to: invitation.email, code: invitation.code,
            subject: statusOf(updated) === "declined" ? "Thank you for letting us know" : before ? "We've updated your reply" : "Your reply has arrived",
            body: `${what} You can change your answers from your invitation until we close replies.`,
          },
          ...state.outbox,
        ],
      },
      ctx, what, id,
    ),
  };
}

const dietText = (a?: GuestAnswer) => (a ? [...[...a.diet].sort(), a.dietNote].filter(Boolean).join(", ") : "");
export const dietOf = dietText;
export const tableName = (id: string) => tables.find((t) => t.id === id)?.name ?? id;

/** One plain sentence for the activity log and the confirmation message. */
function describe(invitation: Invitation, before: Reply | null, next: Draft) {
  const name = (g: Guest) => g.name || next.guests[g.id].name || "a guest";
  if (!before) {
    const coming = invitation.guests.filter((g) => next.guests[g.id].going?.length);
    const not = invitation.guests.filter((g) => !g.companion && !next.guests[g.id].going?.length);
    return [coming.length && `${list(coming.map(name))} ${coming.length > 1 ? "are" : "is"} coming.`, not.length && `${list(not.map(name))} can't come.`].filter(Boolean).join(" ");
  }
  const parts: string[] = [];
  for (const g of invitation.guests) {
    const a = before.guests[g.id], b = next.guests[g.id];
    if (!a?.going?.length && b.going?.length) parts.push(`${name(g)} is now coming`);
    else if (a?.going?.length && !b.going?.length) parts.push(`${g.name || a.name || "A guest"} is no longer coming`);
    else if (String([...(a?.going ?? [])].sort()) !== String([...(b.going ?? [])].sort())) parts.push(`${name(g)} changed which parts they'll attend`);
    if (b.going?.length && a?.going?.length && dietText(a) !== dietText(b)) parts.push(`${name(g)} updated their food needs`);
    if (b.going?.length && (a?.access ?? "") !== b.access) parts.push(`${name(g)} updated a private access note`);
    if (g.companion && a?.name && b.name && a.name !== b.name) parts.push(`${a.name} was replaced by ${b.name}`);
  }
  if (JSON.stringify(before.travel) !== JSON.stringify(next.travel)) parts.push("travel plans updated");
  if (before.message !== next.message || before.song !== next.song) parts.push("message updated");
  const text = parts.join("; ") || "Reply updated";
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}
export const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : (names[0] ?? ""));

const replace = (state: State, invitation: Invitation): State => ({ ...state, invitations: state.invitations.map((i) => (i.id === invitation.id ? invitation : i)) });
const logged = (state: State, ctx: Context, what: string, invitation?: string): State => ({ ...state, log: [{ id: uid(ctx.now), at: ctx.now, who: ctx.who, what, invitation }, ...state.log] });
const holder = (state: State, guestId: string) => state.invitations.find((i) => i.guests.some((g) => g.id === guestId));
const patchGuest = (state: State, guestId: string, patch: Partial<Guest>): State => {
  const invitation = holder(state, guestId)!;
  return replace(state, { ...invitation, guests: invitation.guests.map((g) => (g.id === guestId ? { ...g, ...patch } : g)) });
};

export function markOpened(state: State, id: string, ctx: Context): State {
  const invitation = state.invitations.find((i) => i.id === id);
  if (!invitation || invitation.openedAt) return state;
  return logged(replace(state, { ...invitation, openedAt: ctx.now }), ctx, "Opened the invitation for the first time.", id);
}

/** Puts an earlier reply back. The current one is kept in the history. */
export function restoreReply(state: State, id: string, at: string, ctx: Context): Result {
  const invitation = state.invitations.find((i) => i.id === id);
  const old = invitation?.past.find((r) => r.at === at);
  if (!invitation || !old) return { ok: false, reason: "That earlier reply is no longer there." };
  const sent = sendReply(state, id, old, invitation.reply?.at ?? null, ctx, true);
  return sent.ok ? { ok: true, state: sent.state, note: "Earlier reply restored" } : { ok: false, reason: "The earlier reply no longer fits this invitation." };
}

/* Seating */

export const seatedAt = (state: State, table: string) => state.invitations.flatMap((i) => i.guests.filter((g) => g.table === table).map((guest) => ({ guest, invitation: i })));
export const dining = (state: State) => state.invitations.flatMap((i) => i.guests.filter((g) => goingTo(i, g).includes("reception")).map((guest) => ({ guest, invitation: i })));

export function seat(state: State, guestId: string, table: string | null, ctx: Context): Result {
  const invitation = holder(state, guestId);
  const guest = invitation?.guests.find((g) => g.id === guestId);
  if (!invitation || !guest) return { ok: false, reason: "That guest is no longer on the list." };
  const name = guestName(invitation, guest);
  if (table === null) return { ok: true, state: logged(patchGuest(state, guestId, { table: undefined }), ctx, `Moved ${name} off ${guest.table ? tableName(guest.table) : "their table"}.`, invitation.id) };
  if (guest.table === table) return { ok: true, state };
  if (!goingTo(invitation, guest).includes("reception")) return { ok: false, reason: `${name} isn't coming to dinner, so they don't need a seat.` };
  const found = tables.find((t) => t.id === table);
  if (!found) return { ok: false, reason: "That table doesn't exist." };
  if (seatedAt(state, table).length >= found.seats) return { ok: false, reason: `${found.name} is full. All ${found.seats} seats are taken.` };
  return { ok: true, state: logged(patchGuest(state, guestId, { table }), ctx, `Seated ${name} at ${found.name}.`, invitation.id) };
}

/** Seats everyone who's waiting, keeping each household together where a table has room. */
export function seatEveryone(state: State, ctx: Context): Result {
  let next = state, count = 0;
  const waiting = state.invitations
    .map((i) => ({ i, guests: i.guests.filter((g) => !g.table && goingTo(i, g).includes("reception")) }))
    .filter((w) => w.guests.length)
    .sort((a, b) => b.guests.length - a.guests.length);
  for (const { i, guests } of waiting) {
    const family = i.guests.find((g) => g.table)?.table;
    const room = (id: string) => 8 - seatedAt(next, id).length;
    const sameGroup = (id: string) => seatedAt(next, id).filter((s) => s.invitation.group === i.group).length;
    const best = tables.filter((t) => room(t.id) >= guests.length).sort((a, b) => Number(b.id === family) - Number(a.id === family) || sameGroup(b.id) - sameGroup(a.id) || room(a.id) - room(b.id))[0];
    for (const g of guests) {
      const table = best && room(best.id) > 0 ? best : tables.find((t) => room(t.id) > 0);
      if (!table) break;
      next = patchGuest(next, g.id, { table: table.id });
      count++;
    }
  }
  if (!count) return { ok: false, reason: "Everyone coming to dinner already has a seat." };
  return { ok: true, state: logged(next, ctx, `Seated ${count} ${count === 1 ? "guest" : "guests"}, keeping households together.`), note: `${count} seated` };
}

/* Links, reminders and changes */

export function replaceLink(state: State, id: string, ctx: Context, code = newCode()): Result {
  const invitation = state.invitations.find((i) => i.id === id);
  if (!invitation) return { ok: false, reason: "That invitation is no longer there." };
  const updated = { ...invitation, code, oldCodes: [...invitation.oldCodes, invitation.code] };
  const mail = { id: uid(ctx.now), at: ctx.now, to: invitation.email, code, subject: "Your new invitation link", body: "Please use this link from now on. The one you had before has been switched off." };
  return { ok: true, state: logged({ ...replace(state, updated), outbox: [mail, ...state.outbox] }, ctx, "Replaced the invitation link. The old one no longer opens.", id), note: "New link sent" };
}

/** The reply is identical whether or not the address is on the list, so nobody can use this to discover who's invited. */
export function recoverLink(state: State, email: string, ctx: Context): State {
  const wanted = email.trim().toLowerCase();
  const found = state.invitations.filter((i) => i.email.toLowerCase() === wanted);
  if (!found.length) return state;
  return found.reduce(
    (s, i) => logged({ ...s, outbox: [{ id: uid(ctx.now), at: ctx.now, to: i.email, code: i.code, subject: "Here's your invitation again", body: "You asked for your invitation link. If that wasn't you, you can ignore this message." }, ...s.outbox] }, ctx, "Asked for their invitation link again.", i.id),
    state,
  );
}

const day = 86_400_000;
/** Who a reminder would reach: only people who haven't replied, and nobody twice in three days. */
export function remindable(state: State, now: string) {
  const waiting = state.invitations.filter((i) => !i.reply);
  const due = waiting.filter((i) => !i.remindedAt || Date.parse(now) - Date.parse(i.remindedAt) > 3 * day);
  return { due, resting: waiting.length - due.length };
}
export function remind(state: State, ids: string[], ctx: Context): Result {
  const due = remindable(state, ctx.now).due.filter((i) => ids.includes(i.id));
  if (!due.length) return { ok: false, reason: "Everyone here has replied or was reminded in the last three days." };
  let next = state;
  for (const i of due) {
    const mail = { id: uid(ctx.now), at: ctx.now, to: i.email, code: i.code, subject: "Will you be with us in Cape Town?", body: `Dear ${i.salutation}, we'd love to know if you can come. It takes about two minutes, and you can change your answers later.` };
    next = { ...replace(next, { ...i, remindedAt: ctx.now }), outbox: [mail, ...next.outbox] };
  }
  return { ok: true, state: logged(next, ctx, `Reminded ${due.length} ${due.length === 1 ? "household" : "households"} to reply.`, due.length === 1 ? due[0].id : undefined), note: `${due.length} sent` };
}
export function schedule(state: State, date: string, ctx: Context): Result {
  if (!date || Date.parse(date) <= Date.parse(ctx.now)) return { ok: false, reason: "Choose a date in the future." };
  if (state.scheduled.some((s) => s.date === date && !s.sentAt)) return { ok: false, reason: "There's already a reminder on that day." };
  return { ok: true, state: logged({ ...state, scheduled: [...state.scheduled, { id: uid(ctx.now), date }].sort((a, b) => a.date.localeCompare(b.date)) }, ctx, `Scheduled a reminder for ${date}.`), note: "Reminder scheduled" };
}
export const unschedule = (state: State, id: string, ctx: Context): State => logged({ ...state, scheduled: state.scheduled.filter((s) => s.id !== id) }, ctx, "Cancelled a scheduled reminder.");

export function changeEvent(state: State, id: EventId, to: { start: string; place: string }, reason: string, ctx: Context): Result {
  const event = state.events.find((e) => e.id === id)!;
  if (!to.start || !to.place.trim()) return { ok: false, reason: "Add both a time and a place." };
  if (event.start === to.start && event.place === to.place.trim()) return { ok: false, reason: "Nothing has changed yet." };
  const length = Date.parse(event.end) - Date.parse(event.start);
  const end = new Date(Date.parse(`${to.start}:00Z`) + length).toISOString().slice(0, 16);
  const affected = state.invitations.filter((i) => i.events.includes(id) && statusOf(i) !== "declined");
  const change = { id, at: ctx.now, from: { start: event.start, place: event.place }, to: { start: to.start, place: to.place.trim() }, reason: reason.trim() };
  const mails = affected.map((i) => ({ id: uid(ctx.now), at: ctx.now, to: i.email, code: i.code, subject: `A change to ${event.name.toLowerCase()}`, body: `${event.name} is now at ${to.start.slice(11)} at ${change.to.place}. ${change.reason}`.trim() }));
  return {
    ok: true,
    note: `${affected.length} households told`,
    state: logged({ ...state, events: state.events.map((e) => (e.id === id ? { ...e, start: to.start, end, place: change.to.place } : e)), changes: [change, ...state.changes], outbox: [...mails, ...state.outbox] }, ctx, `Changed ${event.name.toLowerCase()} from ${event.start.slice(11)}, ${event.place} to ${to.start.slice(11)}, ${change.to.place}.`),
  };
}
export const setRepliesOpen = (state: State, open: boolean, ctx: Context): State => logged({ ...state, repliesOpen: open }, ctx, open ? "Reopened replies." : "Closed replies. Guests are asked to contact Naledi instead.");
export const settleAlert = (state: State, id: string, ctx: Context): State => {
  const alert = state.alerts.find((a) => a.id === id);
  return alert ? logged({ ...state, alerts: state.alerts.map((a) => (a.id === id ? { ...a, done: true } : a)) }, ctx, `Marked as dealt with: ${alert.what}.`, alert.invitation) : state;
};
export const setNote = (state: State, id: string, note: string, ctx: Context): State => {
  const invitation = state.invitations.find((i) => i.id === id)!;
  return invitation.note === note.trim() ? state : logged(replace(state, { ...invitation, note: note.trim() }), ctx, "Updated the private note.", id);
};

/* The door */

export function checkIn(state: State, guestId: string, ctx: Context): Result {
  const invitation = holder(state, guestId);
  const guest = invitation?.guests.find((g) => g.id === guestId);
  if (!invitation || !guest) return { ok: false, reason: "That guest is no longer on the list." };
  const name = guestName(invitation, guest);
  if (guest.arrivedAt) return { ok: false, reason: `${name} has already arrived.` };
  if (!goingTo(invitation, guest).includes("ceremony")) return { ok: false, reason: `${name} isn't expected at the ceremony. Please ask Naledi.` };
  return { ok: true, state: logged(patchGuest(state, guestId, { arrivedAt: ctx.now }), ctx, `Welcomed ${name}.`, invitation.id) };
}
export function undoCheckIn(state: State, guestId: string, ctx: Context): Result {
  const invitation = holder(state, guestId);
  const guest = invitation?.guests.find((g) => g.id === guestId);
  if (!invitation || !guest?.arrivedAt) return { ok: false, reason: "They haven't been checked in." };
  return { ok: true, state: logged(patchGuest(state, guestId, { arrivedAt: undefined }), ctx, `Corrected a mistake: ${guestName(invitation, guest)} hasn't arrived yet.`, invitation.id) };
}

/* What the planner sees */

export function totals(state: State) {
  const people = state.invitations.flatMap((i) => i.guests.map((guest) => ({ guest, i })));
  // A companion only counts once somebody has said they're bringing one.
  const invited = people.filter(({ guest, i }) => !guest.companion || goingTo(i, guest).length).length;
  const coming = people.filter(({ guest, i }) => goingTo(i, guest).length).length;
  const waiting = people.filter(({ guest, i }) => !i.reply && !guest.companion).length;
  return {
    invited, coming, waiting, declined: invited - coming - waiting,
    households: state.invitations.length,
    possible: people.filter(({ guest, i }) => !i.reply && guest.companion).length,
    arrived: people.filter(({ guest }) => guest.arrivedAt).length,
    perEvent: Object.fromEntries(state.events.map((e) => [e.id, people.filter(({ guest, i }) => goingTo(i, guest).includes(e.id)).length])) as Record<EventId, number>,
  };
}

/** Things worth raising that nobody has reported: worked out from the list itself. */
export function concerns(state: State): { id: string; what: string; why: string; invitation?: string; go: "seating" | "guests" | "messages" }[] {
  const out: ReturnType<typeof concerns> = [];
  for (const { guest, invitation } of dining(state)) {
    if (!guest.child || !guest.table) continue;
    const near = invitation.guests.some((g) => !g.child && g.table === guest.table);
    if (!near) out.push({ id: `child-${guest.id}`, what: `${guest.name} isn't seated with a parent`, why: `They're at ${tableName(guest.table)} without an adult from their household`, invitation: invitation.id, go: "seating" });
  }
  const unseated = dining(state).filter((d) => !d.guest.table).length;
  if (unseated) out.push({ id: "unseated", what: `${unseated} ${unseated === 1 ? "guest needs" : "guests need"} a seat at dinner`, why: "They're coming, but they aren't at a table yet", go: "seating" });
  const help = state.invitations.filter((i) => i.reply?.travel.stay === "help").length;
  if (help) out.push({ id: "stay", what: `${help} ${help === 1 ? "household wants" : "households want"} help finding a room`, why: "Rooms at Arum House are limited", go: "guests" });
  return out;
}

/** Quotes every value and disarms anything a spreadsheet might run as a formula. */
export const csvCell = (value: string | number) => `"${String(value).replace(/^([=+\-@\t\r])/, "'$1").replaceAll('"', '""')}"`;
export function toCsv(state: State, role: Role) {
  const privateNotes = role === "planner";
  const head = ["Household", "Guest", "Group", "Status", "Attending", "Table", "Food needs", "Staying at", "Shuttle", ...(privateNotes ? ["Access needs", "Email", "Phone"] : [])];
  const rows = state.invitations.flatMap((i) =>
    i.guests.filter((g) => !g.companion || goingTo(i, g).length).map((g) => {
      const a = i.reply?.guests[g.id];
      const status = !i.reply ? "Waiting" : a?.going?.length ? "Coming" : "Declined";
      return [i.household, guestName(i, g), i.group, status, goingTo(i, g).map((e) => state.events.find((x) => x.id === e)!.name).join("; "), g.table ? tableName(g.table) : "", dietText(a), i.reply?.travel.stay ?? "", i.reply?.travel.shuttle ? "Yes" : "", ...(privateNotes ? [a?.access ?? "", i.email, i.phone] : [])];
    }),
  );
  return "\ufeff" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}

/** Remembers who sits where, so a big change such as automatic seating can be taken back in one step. */
export const seatMap = (state: State) => Object.fromEntries(state.invitations.flatMap((i) => i.guests.map((g) => [g.id, g.table])));
export const restoreSeats = (state: State, map: Record<string, string | undefined>, ctx: Context): State =>
  logged(
    { ...state, invitations: state.invitations.map((i) => ({ ...i, guests: i.guests.map((g) => ({ ...g, table: goingTo(i, g).includes("reception") ? map[g.id] : undefined })) })) },
    ctx, "Put the seating plan back to how it was.",
  );

/**
 * The reference inside a guest's QR pass. It isn't their invitation code, so a photo of the pass can't open the
 * invitation, and it survives a replaced link so nobody is turned away with an older pass.
 */
export function passRef(invitation: Invitation) {
  let h = 2166136261;
  for (const c of invitation.oldCodes[0] ?? invitation.code) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return `AD-${h.toString(36).toUpperCase().padStart(7, "0").slice(-7)}`;
}
