import assert from "node:assert/strict";
import { test } from "node:test";
import { guests, sample, token } from "./guests.ts";
import { START, admit, advance, callSupervisor, find, goOffline, isOffline, known, ledger, outage, override, parse, reconnect, requestWalkIn, reviews, scan, seedState, settle, summary, undo, waiting } from "./logic.ts";
import type { State } from "./model.ts";

const me = "Door team";
const at = (clock: number): State => ({ ...seedState(), clock });

test("the list has 2,000 guests with unique codes", () => {
  assert.equal(guests.length, 2000);
  assert.equal(new Set(guests.map((g) => g.code)).size, 2000);
});
test("reads a QR code, a link and a typed code", () => {
  const c = sample.valid.code;
  assert.equal(parse(token(c))?.code, c);
  assert.equal(parse(`https://x.example/pass/${token(c).replaceAll(".", "/")}`)?.code, c);
  assert.equal(parse(`${c.slice(0, 4).toLowerCase()}-${c.slice(4)} `)?.code, c);
  assert.equal(parse("hello"), null);
});
test("a valid pass is let in once and recorded", () => {
  const a = scan(seedState(), "main-a", token(sample.valid.code), me);
  assert.equal(a.result.kind, "admit");
  assert.equal(a.state.entries.length, 1);
  const b = scan(advance(a.state, 3), "main-b", token(sample.valid.code), me);
  assert.equal(b.result.kind, "repeat");
  assert.equal(b.result.kind === "repeat" && b.result.first.door, "main-a");
  assert.equal(b.state.entries.length, 1);
});
test("the same door reading a pass twice in a few seconds isn't an alarm", () => {
  const a = scan(seedState(), "main-a", token(sample.valid.code), me);
  const b = scan(advance(a.state, 0.1), "main-a", token(sample.valid.code), me);
  assert.equal(b.result.kind === "repeat" && b.result.again, true);
});
test("a pass used earlier in the evening shows where and when", () => {
  const r = scan(seedState(), "main-a", token(sample.used.code), me).result;
  assert.equal(r.kind === "repeat" && r.first.door, "main-b");
  assert.equal(r.kind === "repeat" && r.again, false);
});
test("copied, unknown, unreadable and cancelled passes are refused, each with its own answer", () => {
  const s = seedState(), c = sample.valid.code;
  const forged = scan(s, "main-a", `EP27.${c}.AAAA`, me);
  assert.deepEqual([forged.result.kind, forged.result.kind === "invalid" && forged.result.why], ["invalid", "forged"]);
  assert.equal(forged.state.audit.length, 1);
  assert.equal((scan(s, "main-a", "EP27.ZZZZ9999.AAAA", me).result as { why: string }).why, "unknown");
  assert.equal((scan(s, "main-a", "https://example.com", me).result as { why: string }).why, "unreadable");
  assert.equal(scan(s, "main-a", token(sample.cancelled.code), me).result.kind, "cancelled");
});
test("each door lets in only the passes it's for, and only once it's open", () => {
  assert.equal(scan(seedState(), "vip-1", token(sample.general.code), me).result.kind, "denied");
  assert.equal(scan(seedState(), "vip-1", token(sample.vip.code), me).result.kind, "admit");
  assert.equal(scan(seedState(), "hall-1", token(sample.valid.code), me).result.kind, "closed");
  assert.equal(scan(at(95), "hall-1", token(sample.valid.code), me).result.kind, "admit");
});
test("a supervisor can override with a reason, and it's written down", () => {
  assert.equal(override(seedState(), "vip-1", sample.general.id, "Supervisor", " ").ok, false);
  const o = override(seedState(), "vip-1", sample.general.id, "Supervisor", "Presenting an award");
  assert.ok(o.ok && o.result.kind === "admit" && o.state.audit[0].what.includes("Presenting an award"));
  assert.equal(override(seedState(), "main-a", sample.cancelled.id, "Supervisor", "He asked nicely").ok, false);
});
test("two doors can't both let the same pass in", () => {
  const a = scan(seedState(), "main-a", token(sample.valid.code), me), b = scan(a.state, "main-b", token(sample.valid.code), me);
  assert.deepEqual([a.result.kind, b.result.kind], ["admit", "repeat"]);
});
test("an offline door keeps working from its last copy and saves its scans", () => {
  let s = goOffline(seedState(), "main-a");
  assert.equal(isOffline(s, "main-a"), true);
  const a = scan(s, "main-a", token(sample.valid.code), me);
  assert.equal(a.result.kind === "admit" && a.result.offline, true);
  assert.equal(a.state.entries.length, 0);
  assert.equal(waiting(a.state, "main-a"), 1);
  assert.equal(ledger(a.state).some((e) => e.guest === sample.valid.id), false, "the organizer hasn't been told yet");
  assert.equal(scan(a.state, "main-a", token(sample.valid.code), me).result.kind, "repeat", "the device still catches its own repeats");
  assert.equal(scan(a.state, "main-a", token(sample.used.code), me).result.kind, "repeat", "and anything it knew before the signal dropped");
  s = reconnect(a.state, "main-a").state;
  assert.equal(waiting(s, "main-a"), 0);
  assert.equal(ledger(s).filter((e) => e.guest === sample.valid.id).length, 1);
});
test("a pass used at two doors while one was offline is flagged, never silently accepted or dropped", () => {
  let s = goOffline(seedState(), "main-a");
  s = scan(s, "main-b", token(sample.offline.code), me).state; // another door, online
  const a = scan(s, "main-a", token(sample.offline.code), me);
  assert.equal(a.result.kind, "admit", "the offline door can't know");
  const r = reconnect(a.state, "main-a");
  assert.deepEqual([r.sent, r.clashes], [1, 1]);
  const open = reviews(r.state).filter((x) => !x.done && x.kind === "conflict");
  assert.equal(open.length, 1);
  assert.equal(ledger(r.state).filter((e) => e.guest === sample.offline.id).length, 2);
  const once = settle(r.state, open[0].id, "once", "Supervisor");
  assert.ok(once.ok && summary(once.state).here === summary(seedState()).here + 1);
  const two = settle(r.state, open[0].id, "two", "Supervisor");
  assert.ok(two.ok && scan(two.state, "hall-1", token(sample.offline.code), me).result.kind === "cancelled");
  assert.equal(two.ok && settle(two.state, open[0].id, "once", "Other").ok, false, "can't be settled twice");
});
test("door C's outage holds its scans back, then sends them with one clash", () => {
  const during = at(outage.from + 5), after = at(outage.to + 0.5);
  assert.equal(isOffline(during, "main-c"), true);
  assert.ok(waiting(during, "main-c") > 5);
  assert.ok(summary(after).here - summary(during).here > waiting(during, "main-c"));
  assert.equal(known(during, "main-c").some((e) => e.offline), true);
  assert.equal(reviews(during).some((r) => r.id === "s-clash"), false);
  assert.equal(reviews(after).find((r) => r.id === "s-clash")?.done, undefined);
  const fixed = settle(after, "s-clash", "once", "Supervisor");
  assert.ok(fixed.ok && summary(fixed.state).here === summary(after).here);
  assert.ok(fixed.ok && ledger(fixed.state).filter((e) => e.guest === sample.shared.id && !fixed.state.undone[e.id]).length === 1);
});
test("a check-in can be taken back with a reason, and the guest can then come in", () => {
  const a = admit(seedState(), "main-a", sample.general.id, me, "search");
  const id = a.result.kind === "admit" ? a.result.entry.id : "";
  assert.equal(undo(a.state, id, "Supervisor", "").ok, false);
  const u = undo(a.state, id, "Supervisor", "Tapped the wrong Emeka");
  assert.ok(u.ok && u.state.audit.at(-1)!.what.includes("wrong Emeka"));
  assert.equal(u.ok && undo(u.state, id, "Supervisor", "again please").ok, false);
  assert.equal(u.ok && scan(u.state, "main-a", token(sample.general.code), me).result.kind, "admit");
  const crowd = undo(seedState(), `c-${sample.used.id}-main`, "Supervisor", "Wrong person");
  assert.ok(crowd.ok && summary(crowd.state).here === summary(seedState()).here - 1);
});
test("someone not on the list goes to a supervisor, who can approve or decline", () => {
  const bad = requestWalkIn(seedState(), "main-a", { name: "Bola", company: "", host: "", phone: "abc" });
  assert.ok(!bad.ok && bad.errors.name && bad.errors.host && bad.errors.phone);
  const w = requestWalkIn(seedState(), "main-a", { name: "Bola Adisa", company: "Kite Payments", host: "Guest of table 12", phone: "" });
  assert.ok(w.ok);
  const r = reviews(w.state).find((x) => x.kind === "walk-in" && x.person?.name === "Bola Adisa")!;
  assert.equal(settle(w.state, r.id, "decline", "Supervisor", "").ok, false);
  const yes = settle(w.state, r.id, "approve", "Supervisor");
  assert.ok(yes.ok && yes.state.added.length === 1 && summary(yes.state).invited === 2001 && summary(yes.state).here === summary(seedState()).here + 1);
  assert.ok(yes.ok && find(yes.state, "bola adisa")[0].guest.id === "w1");
  assert.ok(yes.ok && scan(yes.state, "main-b", "WALK0001", me).result.kind === "repeat");
});
test("a repeat scan can be sent to a supervisor once, and blocked", () => {
  let s = callSupervisor(seedState(), "main-a", "repeat", "Shown twice", sample.used.id);
  s = callSupervisor(s, "main-a", "repeat", "Shown twice", sample.used.id);
  assert.equal(s.reviews.length, 1);
  const b = settle(s, s.reviews[0].id, "block", "Supervisor");
  assert.ok(b.ok && scan(b.state, "hall-1", token(sample.used.code), me).result.kind === "cancelled");
});
test("search copes with short names, misspellings, companies, phones and codes", () => {
  const s = seedState(), top = (q: string) => find(s, q).map((f) => f.guest.id);
  assert.ok(top("seun olanrewaju").includes(sample.misspelt.id));
  assert.ok(top("Oluwasen Olanrewaj").includes(sample.misspelt.id));
  assert.ok(top("tolani kite").includes(sample.used.id));
  assert.equal(top(sample.valid.phone.slice(-4)).includes(sample.valid.id), true);
  assert.equal(top(sample.valid.code)[0], sample.valid.id);
  assert.deepEqual(top("x"), []);
  assert.deepEqual(top("zzzzqq"), []);
});
test("the operations numbers add up", () => {
  const a = summary(seedState()), b = summary(at(120));
  assert.equal(a.invited, 2000);
  assert.equal(a.here + a.expected + a.off, 2000);
  assert.ok(a.here > 900 && a.here < 1100 && b.here > a.here);
  assert.equal(a.doors.filter((d) => d.zone === "main").reduce((n, d) => n + d.count, 0), a.here);
  assert.equal(a.categories.reduce((n, c) => n + c.here, 0), a.here);
  assert.equal(a.trend.reduce((n, c) => n + c, 0), a.here);
  assert.equal(a.zones.hall, 0);
  assert.ok(b.zones.hall > 1000 && b.zones.vip > 100);
  assert.equal(a.open, 2);
  assert.equal(START, 66);
});
