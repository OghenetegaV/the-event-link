import { cannedReply, exhibitors, exhibits, polls, sessions, tables } from "./data.ts";
import { DEMO_EXHIBITOR, NOW, fold, type Edits, type Enquiry, type Exhibit, type Exhibitor, type Session, type State } from "./model.ts";

export type Result = { ok: true; state: State; note?: string } | { ok: false; error: string; field?: string };
const fail = (error: string, field?: string): Result => ({ ok: false, error, field });

export const seedState = (): State => ({ version: 1, saved: [], sessions: [], seen: [], enquiries: [], profile: null, card: null, seats: [], votes: {}, questions: [], feedback: null, edits: {} });

export const exhibit = (id: string) => exhibits.find((x) => x.id === id);
export const exhibitor = (id: string) => exhibitors.find((x) => x.id === id)!;
export const session = (id: string) => sessions.find((x) => x.id === id);
/** What the public sees: the exhibitor's own edits laid over what was first published. */
export function shown(s: State, x: Exhibit): Exhibit { const t = x.exhibitor === DEMO_EXHIBITOR ? s.edits.summary?.[x.id] : undefined; return t ? { ...x, summary: t } : x; }
export function maker(s: State, id: string): Exhibitor { const m = exhibitor(id), e = s.edits; return id === DEMO_EXHIBITOR ? { ...m, tagline: e.tagline ?? m.tagline, about: e.about ?? m.about, site: e.site ?? m.site, email: e.email ?? m.email } : m; }

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
export function save(s: State, id: string): Result {
  const x = exhibit(id);
  if (!x) return fail("That exhibit isn't in the exhibition any more.");
  const on = !s.saved.includes(id);
  return { ok: true, state: { ...s, saved: toggle(s.saved, id) }, note: on ? `Saved. ${x.title} is in My visit.` : `Removed ${x.title} from My visit.` };
}
/** Opening an exhibit is remembered, so a visitor can pick up where they left off. */
export function see(s: State, id: string): State { return !exhibit(id) || s.seen[0] === id ? s : { ...s, seen: [id, ...s.seen.filter((x) => x !== id)].slice(0, 12) }; }

export type When = "past" | "live" | "soon" | "later";
export function when(x: { start: number; minutes: number }, now = NOW): When { const end = x.start + x.minutes * 60000; return now >= end ? "past" : now >= x.start ? "live" : x.start - now <= 3 * 3600000 ? "soon" : "later"; }
const overlap = (a: Session, b: Session) => a.start < b.start + b.minutes * 60000 && b.start < a.start + a.minutes * 60000;
/** Pairs of sessions on a visitor's list that run at the same time. */
export function clashes(s: State): [Session, Session][] {
  const mine = s.sessions.map(session).filter((x): x is Session => !!x && when(x) !== "past"), out: [Session, Session][] = [];
  for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) if (overlap(mine[i], mine[j])) out.push(mine[i].start <= mine[j].start ? [mine[i], mine[j]] : [mine[j], mine[i]]);
  return out;
}
export function plan(s: State, id: string): Result {
  const x = session(id);
  if (!x) return fail("That session isn't on the programme any more.");
  if (s.sessions.includes(id)) return { ok: true, state: { ...s, sessions: s.sessions.filter((y) => y !== id) }, note: "Taken off your list." };
  const state = { ...s, sessions: [...s.sessions, id] }, hit = clashes(state).find((p) => p.some((y) => y.id === id))?.find((y) => y.id !== id);
  return { ok: true, state, note: when(x) === "past" ? "Added. It's over, so you'll find it under Watch again." : hit ? `Added. It overlaps with "${hit.title}". Both are kept, and every session can be watched again afterwards.` : "Added to your list. We'll show the time in your own time zone." };
}

const mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function signIn(s: State, p: { name: string; email: string }): Result {
  const name = p.name.trim().replace(/\s+/g, " "), email = p.email.trim().toLowerCase();
  if (name.length < 2) return fail("Enter the name you'd like exhibitors to see.", "name");
  if (!mail.test(email)) return fail("That email address doesn't look complete. Check for a missing @ or ending.", "email");
  return { ok: true, state: { ...s, profile: { name, email } }, note: `Welcome, ${name.split(" ")[0]}. Your saved exhibits and sessions are kept.` };
}
export function signOut(s: State): Result { return { ok: true, state: { ...s, profile: null, card: null, seats: [] }, note: "Signed out. Your saved exhibits stay on this device." }; }

let serial = 0;
const id = (kind: string, n: number) => `${kind}-${n}-${(serial++).toString(36)}`;
export function enquire(s: State, q: { exhibit: string; name: string; email: string; message: string; consent: boolean }, now = NOW): Result {
  const x = exhibit(q.exhibit), name = q.name.trim().replace(/\s+/g, " "), email = q.email.trim().toLowerCase(), message = q.message.trim();
  if (!x) return fail("That exhibit isn't in the exhibition any more.");
  if (name.length < 2) return fail("Enter your name, so the maker knows who's writing.", "name");
  if (!mail.test(email)) return fail("That email address doesn't look complete. The maker replies to it.", "email");
  if (message.length < 10) return fail("Say a little more, so the maker can give a useful answer.", "message");
  if (message.length > 1000) return fail(`That's ${message.length - 1000} characters too long. Keep it under 1,000.`, "message");
  if (!q.consent) return fail(`Tick the box to share your name and email with ${exhibitor(x.exhibitor).name}. They need both to reply.`, "consent");
  const same = (a: string) => fold(a).replace(/\s+/g, " ");
  if (s.enquiries.some((e) => e.exhibit === x.id && same(e.message) === same(message))) return fail(`You've already sent this to ${exhibitor(x.exhibitor).name}. It's in My visit, with any reply.`, "message");
  const e: Enquiry = { id: id("enq", s.enquiries.length + 1), exhibit: x.id, name, email, message, at: now };
  return { ok: true, state: { ...s, enquiries: [...s.enquiries, e], profile: s.profile ?? { name, email } }, note: `Sent to ${exhibitor(x.exhibitor).name}. Their reply will come to ${email} and to My visit.` };
}
/** The exhibitor's side: answering an enquiry. */
export function reply(s: State, enquiry: string, text: string, now = NOW): Result {
  const e = s.enquiries.find((x) => x.id === enquiry), t = text.trim();
  if (!e) return fail("That enquiry isn't here any more.");
  if (e.reply) return fail("This one has already been answered.");
  if (t.length < 5) return fail("Write a reply first.", "reply");
  return { ok: true, state: { ...s, enquiries: s.enquiries.map((x) => (x.id === enquiry ? { ...x, reply: { text: t, at: now } } : x)) }, note: `Sent to ${e.name}.` };
}
export const suggestedReply = cannedReply;

export function vote(s: State, poll: string, option: number): Result {
  const p = polls.find((x) => x.id === poll);
  if (!p || !p.options[option]) return fail("That poll has closed.");
  return { ok: true, state: { ...s, votes: { ...s.votes, [poll]: option } }, note: poll in s.votes ? "Vote changed." : "Thanks. Here's how everyone answered." };
}
/** Everyone's answers, with this visitor's own counted once. */
export function tally(s: State, poll: string) { const p = polls.find((x) => x.id === poll)!, mine = s.votes[poll], votes = p.votes.map((n, i) => n + (i === mine ? 1 : 0)), total = votes.reduce((a, b) => a + b, 0); return { ...p, votes, total, mine, share: votes.map((n) => Math.round((n / total) * 100)) }; }
export function ask(s: State, sessionId: string, text: string, now = NOW): Result {
  const t = text.trim().replace(/\s+/g, " "), x = session(sessionId);
  if (!x) return fail("That session isn't on the programme any more.");
  if (when(x, now) === "past") return fail("This session has ended, so questions are closed.");
  if (t.length < 8) return fail("Write your question first.", "question");
  if (t.length > 280) return fail(`That's ${t.length - 280} characters too long. Questions are read out, so keep them short.`, "question");
  if (s.questions.some((q) => q.session === sessionId && fold(q.text) === fold(t))) return fail("You've already asked that.", "question");
  return { ok: true, state: { ...s, questions: [...s.questions, { session: sessionId, text: t, at: now }] }, note: "Sent to the host. Questions are read out in the last ten minutes." };
}

export function seat(s: State, tableId: string): Result {
  const t = tables.find((x) => x.id === tableId);
  if (!t) return fail("That table isn't running any more.");
  if (s.seats.includes(tableId)) return { ok: true, state: { ...s, seats: s.seats.filter((x) => x !== tableId) }, note: "Seat given up. Someone else can take it." };
  if (!s.profile) return fail("Sign in first, so the host knows who's at the table.");
  if (when(t) === "past") return fail("That table has finished.");
  if (t.taken >= t.seats) return fail("That table is full. Tables stay small so everyone gets to speak.");
  return { ok: true, state: { ...s, seats: [...s.seats, tableId] }, note: `Seat kept. The table opens at the time shown, and the host will see your name${s.card ? " and card" : ""}.` };
}
export const seatsLeft = (s: State, tableId: string) => { const t = tables.find((x) => x.id === tableId)!; return Math.max(0, t.seats - t.taken - (s.seats.includes(tableId) ? 1 : 0)); };
export function leaveCard(s: State, c: { role: string; topic: string; consent: boolean }): Result {
  const role = c.role.trim(), topic = c.topic.trim();
  if (!s.profile) return fail("Sign in first, so your card has a name on it.");
  if (role.length < 2) return fail("Say what you do, in a few words.", "role");
  if (topic.length < 5) return fail("Say what you'd like to talk about.", "topic");
  if (topic.length > 160) return fail("Keep it to a sentence or two.", "topic");
  if (!c.consent) return fail("Tick the box to show your card to other visitors in the lounge.", "consent");
  return { ok: true, state: { ...s, card: { role, topic } }, note: "Your card is on the wall. You can take it down at any time." };
}
export function takeCardDown(s: State): Result { return { ok: true, state: { ...s, card: null }, note: "Card taken down. Nobody can see it now." }; }
export function rate(s: State, f: { rating: number; text: string }): Result {
  if (!Number.isInteger(f.rating) || f.rating < 1 || f.rating > 5) return fail("Choose a rating from 1 to 5.", "rating");
  if (f.text.trim().length > 600) return fail("Keep it under 600 characters.", "text");
  return { ok: true, state: { ...s, feedback: { rating: f.rating, text: f.text.trim() } }, note: s.feedback ? "Updated. Thank you." : "Thank you. The curators read every one." };
}

/** The exhibitor's own page. A real portal would also check who is signed in. */
const web = (t: string) => { try { const u = new URL(t); return u.protocol === "https:" && u.hostname.includes("."); } catch { return false; } };
export function editProfile(s: State, p: { tagline: string; about: string; site: string; email: string }): Result {
  const tagline = p.tagline.trim(), about = p.about.trim(), site = p.site.trim(), email = p.email.trim().toLowerCase();
  if (tagline.length < 10) return fail("Write a line that says what you make.", "tagline");
  if (tagline.length > 90) return fail(`That's ${tagline.length - 90} characters too long. This line sits under your name, so keep it to 90.`, "tagline");
  if (about.length < 40) return fail("Tell visitors a little more about the studio.", "about");
  if (about.length > 600) return fail(`That's ${about.length - 600} characters too long.`, "about");
  if (!web(site)) return fail("Enter your website in full, starting with https://", "site");
  if (!mail.test(email)) return fail("That email address doesn't look complete. Enquiries are sent to it.", "email");
  return { ok: true, state: { ...s, edits: { ...s.edits, tagline, about, site, email } }, note: "Published. Visitors see it straight away." };
}
export function editSummary(s: State, exhibitId: string, text: string): Result {
  const x = exhibit(exhibitId), t = text.trim();
  if (!x || x.exhibitor !== DEMO_EXHIBITOR) return fail("You can only change your own exhibits.");
  if (t.length < 20) return fail("Describe the piece in a sentence.", "summary");
  if (t.length > 120) return fail(`That's ${t.length - 120} characters too long. This line is shown on cards, so keep it to 120.`, "summary");
  return { ok: true, state: { ...s, edits: { ...s.edits, summary: { ...s.edits.summary, [exhibitId]: t } } }, note: "Published. Visitors see it straight away." };
}
export const MODEL_LIMIT = 25 * 1024 * 1024;
/** Checks a 3D file before anything is sent. */
export function checkModel(f: { name: string; size: number }): string | null {
  if (!/\.(glb|gltf)$/i.test(f.name)) return "Send the model as a .glb file. Most 3D tools can export one.";
  if (f.size === 0) return "That file is empty. Try exporting it again.";
  if (f.size > MODEL_LIMIT) return `That file is ${(f.size / 1048576).toFixed(0)} MB. The limit is 25 MB, so it opens quickly on a phone.`;
  return null;
}
export function submitModel(s: State, exhibitId: string, f: { name: string; size: number }, now = NOW): Result {
  const x = exhibit(exhibitId), bad = checkModel(f);
  if (!x || x.exhibitor !== DEMO_EXHIBITOR) return fail("You can only change your own exhibits.");
  if (bad) return fail(bad, "model");
  return { ok: true, state: { ...s, edits: { ...s.edits, model: { ...s.edits.model, [exhibitId]: { name: f.name, size: f.size, at: now, state: "in review" } } } }, note: "Received. The curators check every model before it goes on show, usually within a day." };
}
export const undoEdits = (s: State): State => ({ ...s, edits: {} });

/** How an exhibitor's work is doing: the exhibition's numbers plus whatever this visitor has done. */
export function engagement(s: State, exhibitorId: string) {
  const rows = exhibits.filter((x) => x.exhibitor === exhibitorId).map((x) => ({ exhibit: x, views: x.views + (s.seen.includes(x.id) ? 1 : 0), saves: x.saves + (s.saved.includes(x.id) ? 1 : 0), enquiries: s.enquiries.filter((e) => e.exhibit === x.id) }));
  return { rows, views: rows.reduce((n, r) => n + r.views, 0), saves: rows.reduce((n, r) => n + r.saves, 0), inbox: rows.flatMap((r) => r.enquiries).sort((a, b) => b.at - a.at) };
}

/** One edit away: a letter wrong, missing or extra. Enough for "alumnium" to find aluminium. */
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, slips = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++slips > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return slips + (a.length - i) + (b.length - j) <= 1;
}
export type Filter = { q?: string; space?: string; saved?: boolean };
export function search(s: State, f: Filter): Exhibit[] {
  const words = fold(f.q ?? "").split(/[^a-z0-9]+/).filter(Boolean);
  return exhibits.map((x) => shown(s, x)).filter((x) => {
    if (f.space && x.space !== f.space) return false;
    if (f.saved && !s.saved.includes(x.id)) return false;
    if (!words.length) return true;
    const m = exhibitor(x.exhibitor), hay = fold([x.title, x.kind, x.summary, m.name, m.city, m.country, ...x.tags, ...x.facts.map((y) => y[1])].join(" ")).split(/[^a-z0-9]+/).filter(Boolean);
    return words.every((w) => hay.some((h) => h.startsWith(w) || (w.length >= 5 && near(w, h.slice(0, Math.max(w.length, h.length > w.length + 1 ? w.length : h.length))))));
  });
}

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
const esc = (t: string) => t.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
/** A calendar entry. It's written in UTC, so the visitor's calendar puts it at the right hour wherever they are. */
export function ics(x: Session, link: string) {
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Form and Future//Exhibition//EN", "BEGIN:VEVENT", `UID:${x.id}@formandfuture.example`, `DTSTAMP:${stamp(NOW)}`, `DTSTART:${stamp(x.start)}`, `DTEND:${stamp(x.start + x.minutes * 60000)}`, `SUMMARY:${esc(`${x.title} (Form & Future 2028)`)}`, `DESCRIPTION:${esc(`${x.about}\n\nWatch at ${link}`)}`, `URL:${link}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
/** Where to send a visitor who has been here before. */
export function next(s: State): Exhibit | undefined { const last = exhibit(s.seen[0] ?? ""); if (!last) return; const room = exhibits.filter((x) => x.space === last.space); return room.find((x) => !s.seen.includes(x.id)) ?? exhibits.find((x) => !s.seen.includes(x.id)); }
export type { Edits };
