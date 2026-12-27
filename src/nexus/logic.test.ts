import assert from "node:assert/strict";
import { test } from "node:test";
import * as L from "./logic.ts";
import { halls, type State } from "./model.ts";

const ctx = { now: "2027-09-21T10:00:00.000Z", who: "Test" };
const s0 = L.seedState();
const must = <T extends { ok: boolean }>(r: T) => { assert.ok(r.ok, "why" in r ? String(r.why) : ""); return r as Extract<T, { ok: true }>; };
const form = (over: Partial<L.Form> = {}): L.Form => ({ ...L.blank("general"), name: "Test Person", email: "test@post.example", org: "Independent", ...over });
const maya = L.personByCode(s0, "maya-2k7q")!;

test("the starting programme has no double-booked halls or speakers", () => {
  for (const x of s0.sessions) assert.deepEqual(L.problems(s0, x.id, L.slotOf(x)).filter((p) => p.stop), [], x.id);
});
test("no workshop starts with more people than places", () => {
  const n = L.interest(s0);
  for (const x of s0.sessions.filter((y) => y.reserve)) assert.ok((n[x.id] ?? 0) <= halls[x.hall].seats, x.id);
});
test("the organizer is warned about a talk that outgrew its room", () => assert.ok(L.alerts(s0).some((a) => a.id === "seats-heat-map")));

test("moving a session updates everyone's plan, tells them once and keeps the old details", () => {
  const n = L.holders(s0, "heat-map").length;
  assert.equal(L.changeSession(s0, ctx, "heat-map", { hall: "main" }, "").ok, false, "main hall is busy");
  const r = must(L.changeSession(s0, ctx, "heat-map", { start: "11:45", end: "12:30" }, "Room swap"));
  assert.equal(r.change.told, n);
  assert.equal(r.change.before.start, "10:45");
  assert.equal(L.find(r.state, "heat-map")!.start, "11:45");
  assert.deepEqual(L.unread(r.state, { ...maya, seen: s0.changes.length }).map((c) => c.session), ["heat-map"]);
  assert.match(L.describe(r.state, r.change)[0], /Now 11:45 to 12:30, not 10:45/);
  assert.equal(L.versionOf(r.state), L.versionOf(s0) + 1);
  assert.equal(L.clashes(r.state, maya.saved).length, L.clashes(s0, maya.saved).length + 1, "it now clashes with the grid panel");
});
test("a speaker can't be in two rooms", () => {
  const r = L.changeSession(s0, ctx, "water", { start: "10:45", end: "11:30" }, "");
  assert.ok(!r.ok && /taken|on stage/.test(r.why));
});
test("saving the same thing twice isn't a change", () => assert.equal(L.changeSession(s0, ctx, "grid", {}, "").ok, false));
test("cancelling frees the hall, and restoring checks it's still free", () => {
  const a = must(L.changeSession(s0, ctx, "small-models", { cancelled: true }, "Unwell")).state;
  const b = must(L.changeSession(a, ctx, "heat-map", { hall: "main" }, "Bigger room")).state;
  const back = L.changeSession(b, ctx, "small-models", { cancelled: false }, "");
  assert.ok(!back.ok && /Main Hall is taken/.test(back.why));
  assert.ok(L.instead(a, L.find(a, "small-models")!, ["small-models"]).length > 0, "alternatives are offered");
});
test("losing a speaker raises an alert", () => {
  const a = must(L.changeSession(s0, ctx, "agents", { speakers: [] }, "")).state;
  assert.ok(L.alerts(a).some((x) => x.id === "who-agents" && x.level === "now"));
});

test("a full workshop queues people, and a freed place goes to the first in line", () => {
  const id = "ws-prompt-audit";
  const free = { ...maya, saved: maya.saved.filter((x) => x !== "heat-map") };
  let s: State = L.patchPerson(s0, maya.id, free);
  const before = s.waits[id];
  const r = must(L.toggleSession(s, ctx, maya.id, id));
  assert.equal(r.result, "waiting");
  s = r.state;
  assert.equal(s.waits[id].at(-1), maya.id);
  const holder = L.holders(s, id)[0];
  s = must(L.toggleSession(s, ctx, holder.id, id)).state;
  assert.ok(L.personById(s, before[0])!.saved.includes(id));
  assert.equal(L.interest(s)[id], 36);
  assert.match(s.outbox[0].subject, /You have a place/);
});
test("nobody can hold two workshops at once, or join a day they aren't coming", () => {
  const s = L.patchPerson(s0, maya.id, { saved: [], days: [3] });
  const no = L.toggleSession(s, ctx, maya.id, "opening");
  assert.ok(!no.ok && /doesn't cover/.test(no.why));
});

test("registering confirms, and a second try with the same email doesn't make a second record", () => {
  const r = must(L.register(s0, ctx, form(), ["opening", "grid"]));
  assert.equal(r.person.status, "confirmed");
  assert.deepEqual(r.person.saved, ["opening", "grid"]);
  const again = L.register(r.state, ctx, form({ email: " TEST@post.example " }));
  assert.ok(!again.ok && again.exists);
  assert.equal(again.state!.outbox[0].subject, "Your summit link");
});
test("each missing answer is named", () => {
  const e = L.check(s0, { ...L.blank("media"), days: [] });
  assert.deepEqual(Object.keys(e).sort(), ["days", "email", "link", "name", "org", "reason"]);
});
test("codes decide who gets in, and full teams are explained", () => {
  assert.match(L.check(s0, form({ type: "speaker", code: "NOPE" })).code!, /starts with SPK/);
  assert.match(L.check(s0, form({ type: "exhibitor", code: "SPN-FERNB" })).code!, /start with EXH/);
  assert.match(L.check(s0, form({ type: "sponsor", code: "SPN-NORTH" })).code!, /used all 14/);
  assert.equal(must(L.register(s0, ctx, form({ type: "vip", code: "vip nexus27" }))).person.status, "confirmed");
  assert.equal(must(L.register(s0, ctx, form({ type: "vip", reason: "Invited" }))).person.status, "review");
});
test("when places run out people queue, and extra places go to them in order", () => {
  const full = must(L.setPlaces(s0, ctx, "general", L.taken(s0, "general"))).state;
  const a = must(L.register(full, ctx, form()));
  const b = must(L.register(a.state, { ...ctx, now: "2027-09-21T11:00:00.000Z" }, form({ email: "two@post.example" })));
  assert.equal(b.person.status, "waiting");
  const more = must(L.setPlaces(b.state, ctx, "general", full.places.general + 1)).state;
  assert.equal(L.personById(more, a.person.id)!.status, "confirmed");
  assert.equal(L.personById(more, b.person.id)!.status, "waiting");
  const gone = L.cancelPlace(more, ctx, a.person.id);
  assert.equal(L.personById(gone, b.person.id)!.status, "confirmed");
  assert.equal(L.setPlaces(s0, ctx, "general", 10).ok, false);
});
test("a decision can be made once, and undone", () => {
  const p = L.everyone(s0).find((x) => x.status === "review")!;
  const yes = L.decide(s0, ctx, p.id, true);
  assert.equal(L.personById(yes, p.id)!.status, "confirmed");
  assert.equal(L.decide(yes, ctx, p.id, false), yes);
  assert.equal(L.personById(L.reopen(yes, ctx, p.id), p.id)!.status, "review");
});
test("dropping a day says which sessions went with it", () => {
  const r = must(L.setDays(s0, ctx, maya.id, [1, 2]));
  assert.ok(r.dropped.length > 0 && r.dropped.every((x) => x.day === 3));
  assert.equal(L.setDays(s0, ctx, maya.id, []).ok, false);
});

test("exhibitors only keep details people agreed to share, and lose them if that changes", () => {
  const r = must(L.scanLead(s0, ctx, "bramble", "MAYA2K7Q"));
  assert.ok(!L.scanLead(r.state, ctx, "bramble", "MAYA2K7Q").ok);
  const off = L.setSharing(r.state, maya.id, false);
  assert.equal(off.companies.find((c) => c.id === "bramble")!.leads.length, 0);
  const no = L.scanLead(off, ctx, "bramble", "MAYA2K7Q");
  assert.ok(!no.ok && /chosen not to share/.test(no.why));
});
test("certificates need enough days, or every day of a one-day pass", () => {
  assert.equal(L.earned({ ...maya, came: [1] }), false);
  assert.equal(L.earned({ ...maya, came: [1, 3] }), true);
  assert.equal(L.earned({ ...maya, days: [2], came: [2] }), true);
});
test("the same announcement can't be sent twice", () => {
  const a = must(L.publish(s0, ctx, "Lifts", "The east lift is out.", true)).state;
  assert.equal(L.publish(a, ctx, "Lifts", "The east lift is out.", true).ok, false);
});
test("recovery only writes to people on the list, and exports can't run formulas", () => {
  assert.equal(L.recover(s0, ctx, "nobody@post.example"), s0);
  assert.equal(L.recover(s0, ctx, maya.email).outbox.length, 1);
  assert.match(L.csv([["=1+1"]]), /"'=1\+1"/);
});

test("suggests bigger rooms that really are free", () => {
  const s = L.seedState();
  const ideas = L.openings(s, "heat-map");
  assert.ok(ideas.length >= 3);
  for (const i of ideas) {
    assert.ok(halls[i.slot.hall].seats >= L.interest(s)["heat-map"]);
    assert.ok(!L.problems(s, "heat-map", i.slot).some((p) => p.stop));
  }
  assert.deepEqual(ideas.map((i) => i.clash), ideas.map((i) => i.clash).toSorted((a, b) => a - b));
  assert.equal(L.changeSession(s, { now: "2027-09-21T09:00:00.000Z", who: "T" }, "heat-map", ideas[0].slot, "x").ok, true);
});

test("introductions need both people to have agreed, and never repeat", () => {
  const ctx = { now: "2027-09-21T09:00:00.000Z", who: "Maya Oduya" };
  const s = L.seedState(), other = L.everyone(s).find((p) => p.open && p.id !== "p1" && p.status === "confirmed")!, closed = L.everyone(s).find((p) => !p.open && p.status === "confirmed")!;
  const first = L.sayHello(s, ctx, "p1", other.id);
  assert.ok(first.ok);
  assert.ok(!JSON.stringify(first.state.outbox).includes("maya.oduya@"));
  assert.equal(L.sayHello(first.state, ctx, "p1", other.id).ok, false);
  assert.equal(L.sayHello(s, ctx, "p1", closed.id).ok, false);
});
