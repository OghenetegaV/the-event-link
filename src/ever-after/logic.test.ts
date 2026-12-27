import assert from "node:assert/strict";
import { test } from "node:test";
import * as L from "./logic.ts";
import type { Draft, Invitation, State } from "./model.ts";
import { calendar } from "./format.ts";
import { samples, replacedCode, seedState } from "./seed.ts";

const at = (n: number) => ({ now: `2027-01-0${n}T10:00:00.000Z`, who: "Guest" });
const inv = (s: State, code: string) => { const f = L.findInvitation(s, code); assert.equal(f.status, "found"); return (f as { invitation: Invitation }).invitation; };
const yes = (i: Invitation, who = i.guests.map((g) => g.id)): Draft => { const d = L.draftFor(i); return { ...d, guests: Object.fromEntries(i.guests.map((g) => [g.id, { ...d.guests[g.id], name: g.companion ? "Robin Shaw" : undefined, going: who.includes(g.id) ? [...i.events] : [] }])) }; };
const sent = (r: L.SendResult) => { assert.equal(r.ok, true, JSON.stringify(r)); return r as { ok: true; state: State; changed: boolean }; };
const good = (r: { ok: boolean }) => { assert.equal(r.ok, true, JSON.stringify(r)); return r as { ok: true; state: State; note?: string }; };
const [folake, thomas, okafor, margaret, priya] = samples.map((s) => s.code);

test("the sample list is the same every time and its codes are unique", () => {
  const a = seedState(), b = seedState();
  assert.deepEqual(a, b);
  assert.equal(new Set(a.invitations.map((i) => i.code)).size, a.invitations.length);
  for (const t of new Set(a.invitations.flatMap((i) => i.guests.map((g) => g.table)))) if (t) assert.ok(L.seatedAt(a, t).length <= 8, t);
  for (const i of a.invitations) if (i.reply) assert.deepEqual(L.checkDraft(i, i.reply), [], i.household);
});
test("a code works however it's typed", () => { assert.equal(inv(seedState(), " fkm7q-4xw9d ").salutation, "Folake"); });
test("sending the same reply twice changes nothing", () => {
  const s = seedState(), i = inv(s, folake), d = yes(i);
  const one = sent(L.sendReply(s, i.id, d, null, at(1)));
  const two = sent(L.sendReply(one.state, i.id, d, at(1).now, at(2)));
  assert.equal(two.changed, false); assert.equal(two.state, one.state);
});
test("changing a reply updates the record and keeps the old one", () => {
  const s = seedState(), i = inv(s, priya);
  const r = sent(L.sendReply(s, i.id, yes(i, [i.guests[0].id]), i.reply!.at, at(1)));
  const after = inv(r.state, priya);
  assert.equal(after.past.length, 1); assert.equal(L.statusOf(after), "partly"); assert.equal(r.state.invitations.length, s.invitations.length);
  const back = good(L.restoreReply(r.state, i.id, after.past[0].at, at(2)));
  assert.equal(L.statusOf(inv(back.state, priya)), "coming");
});
test("a newer reply from the same household is never overwritten unseen", () => {
  const s = seedState(), i = inv(s, okafor);
  const one = sent(L.sendReply(s, i.id, yes(i), null, at(1)));
  const r = L.sendReply(one.state, i.id, yes(i, []), null, at(2));
  assert.equal(r.ok, false); assert.equal((r as { reason: string }).reason, "conflict");
});
test("missing answers are named exactly", () => {
  const i = inv(seedState(), okafor), d = L.draftFor(i);
  assert.deepEqual(L.checkDraft(i, d).map((e) => e.message), ["Tell us whether Chidi Okafor can come", "Tell us whether Ngozi Okafor can come", "Tell us whether Zara Okafor can come", "Tell us whether Kene Okafor can come"]);
});
test("an extra guest is refused politely, with the real allowance", () => {
  const i = inv(seedState(), folake), d = yes(i); d.guests["someone-else"] = { going: ["reception"], diet: [], dietNote: "", access: "" };
  assert.match(L.checkDraft(i, d)[0].message, /Your invitation is for Folake Adeyemi/);
});
test("a companion needs a name, but bringing nobody is fine", () => {
  const i = inv(seedState(), thomas), d = yes(i); d.guests[i.guests[1].id].name = " ";
  assert.match(L.checkDraft(i, d)[0].message, /guest's name/);
  assert.deepEqual(L.checkDraft(i, yes(i, [i.guests[0].id])), []);
});
test("a ceremony-only guest can't be recorded for dinner", () => {
  const i = inv(seedState(), margaret), d = yes(i); d.guests[i.guests[0].id].going = ["ceremony", "reception"];
  assert.equal(L.checkDraft(i, d).length, 1);
});
test("children need an adult from their invitation", () => {
  const i = inv(seedState(), okafor);
  assert.equal(L.checkDraft(i, yes(i, [i.guests[2].id])).length, 1);
  assert.equal(L.checkDraft(i, yes(i, [i.guests[0].id, i.guests[2].id])).length, 0);
});
test("declining after accepting frees the seat and alerts the planner", () => {
  const s = seedState(), i = inv(s, priya);
  const r = sent(L.sendReply(s, i.id, yes(i, []), i.reply!.at, at(1)));
  assert.equal(inv(r.state, priya).guests.some((g) => g.table), false);
  assert.equal(r.state.alerts.filter((a) => a.kind === "declined").length, 2);
  assert.match(r.state.alerts[0].why, /Disa is free/);
});
test("a changed food need alerts the planner", () => {
  const s = seedState(), i = inv(s, priya), d = L.draftFor(i);
  const r = sent(L.sendReply(s, i.id, { ...d, guests: { ...d.guests, [i.guests[1].id]: { ...d.guests[i.guests[1].id], diet: ["nut allergy"] } } }, i.reply!.at, at(1)));
  assert.match(r.state.alerts[0].what, /Marcus Webb's food needs changed to nut allergy/);
});
test("access needs stay out of the log, the couple's export and the confirmation", () => {
  const s = seedState(), i = inv(s, folake), d = yes(i); d.guests[i.guests[0].id].access = "SECRET";
  const r = sent(L.sendReply(s, i.id, d, null, at(1)));
  assert.ok(!JSON.stringify([r.state.log, r.state.outbox, r.state.alerts]).includes("SECRET"));
  assert.ok(!L.toCsv(r.state, "couple").includes("SECRET")); assert.ok(L.toCsv(r.state, "planner").includes("SECRET"));
});
test("closed replies stop guests but not the planner", () => {
  const s = L.setRepliesOpen(seedState(), false, at(1)), i = inv(s, folake);
  assert.equal(L.sendReply(s, i.id, yes(i), null, at(2)).ok, false);
  assert.equal(L.sendReply(s, i.id, yes(i), null, at(2), true).ok, true);
});
test("a replaced link explains itself, and the new one works", () => {
  const s = seedState();
  assert.equal(L.findInvitation(s, replacedCode).status, "replaced");
  const r = good(L.replaceLink(s, inv(s, thomas).id, at(1), "NEWCDE2345"));
  assert.equal(L.findInvitation(r.state, thomas).status, "replaced"); assert.equal(inv(r.state, "NEWCDE2345").salutation, "Thomas");
  assert.equal(L.findInvitation(s, "nonsense").status, "unknown");
});
test("recovery only ever writes to the address on the list", () => {
  const s = seedState();
  assert.equal(L.recoverLink(s, "stranger@post.example", at(1)), s);
  assert.equal(L.recoverLink(s, " Folake.Adeyemi@POST.example", at(1)).outbox[0].to, "folake.adeyemi@post.example");
});
test("a full table refuses a ninth guest", () => {
  let s = seedState();
  const spare = L.dining(s).filter((d) => !d.guest.table);
  while (L.seatedAt(s, "arum").length < 8) s = good(L.seat(s, spare.shift()!.guest.id, "arum", at(1))).state;
  const r = L.seat(s, spare[0].guest.id, "arum", at(1));
  assert.equal(r.ok, false); assert.match((r as { reason: string }).reason, /Arum is full/);
});
test("nobody who isn't coming to dinner can be given a seat", () => { const s = seedState(); assert.equal(L.seat(s, inv(s, folake).guests[0].id, "arum", at(1)).ok, false); });
test("automatic seating fills every seat needed without overfilling or splitting a family", () => {
  const r = good(L.seatEveryone(seedState(), at(1)));
  assert.equal(L.dining(r.state).filter((d) => !d.guest.table).length, 0);
  for (const t of ["arum", "protea", "erica", "aloe", "disa", "watsonia", "agapanthus"]) assert.ok(L.seatedAt(r.state, t).length <= 8);
  assert.equal(L.concerns(r.state).filter((c) => c.id.startsWith("child")).length, 0);
});
test("a child seated away from their parents is raised", () => {
  const s = good(L.seatEveryone(seedState(), at(1))).state, kwame = L.dining(s).find((d) => d.guest.name.startsWith("Kwame"))!;
  const elsewhere = ["arum", "protea", "erica", "aloe", "disa", "watsonia", "agapanthus", "nerine"].find((t) => t !== kwame.guest.table && L.seatedAt(s, t).length < 8)!;
  assert.ok(L.concerns(good(L.seat(s, kwame.guest.id, elsewhere, at(1))).state).some((c) => c.what.includes("Kwame Boateng isn't seated with a parent")));
});
test("reminders skip people who replied and never repeat within three days", () => {
  const s = seedState(), all = s.invitations.map((i) => i.id), waiting = s.invitations.filter((i) => !i.reply).length;
  const r = good(L.remind(s, all, at(1)));
  assert.equal(r.state.outbox.length, waiting); assert.equal(L.remind(r.state, all, at(2)).ok, false); assert.equal(L.remind(r.state, all, at(6)).ok, true);
});
test("a changed time keeps the event's length and only tells guests who are invited to it", () => {
  const s = seedState();
  const r = good(L.changeEvent(s, "reception", { start: "2027-11-06T18:00", place: "The barn" }, "Strong wind", at(1)));
  assert.equal(r.state.events.find((e) => e.id === "reception")!.end, "2027-11-07T00:00");
  assert.ok(!r.state.outbox.some((m) => m.code === margaret)); assert.equal(r.state.changes[0].from.start, "2027-11-06T17:30");
});
test("check-in refuses a second arrival and can be corrected", () => {
  const s = seedState(), g = inv(s, priya).guests[0].id, one = good(L.checkIn(s, g, at(1)));
  assert.equal(L.checkIn(one.state, g, at(2)).ok, false);
  const fixed = good(L.undoCheckIn(one.state, g, at(3)));
  assert.equal(L.totals(fixed.state).arrived, 0); assert.match(fixed.state.log[0].what, /Corrected a mistake/);
  assert.equal(L.checkIn(s, inv(s, folake).guests[0].id, at(1)).ok, false);
});
test("headcounts add up", () => { const t = L.totals(seedState()); assert.equal(t.coming + t.waiting + t.declined, t.invited); assert.ok(t.declined >= 0); console.log(t); });
test("exports disarm spreadsheet formulas", () => { assert.equal(L.csvCell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`); });
test("new codes avoid letters that sound or look alike", () => { for (let n = 0; n < 200; n++) assert.match(L.newCode(), /^[2-9A-HJKMNP-Z]{10}$/); });
test("a big seating change can be taken back", () => {
  const s = seedState(), map = L.seatMap(s), all = good(L.seatEveryone(s, at(1)));
  assert.deepEqual(L.seatMap(L.restoreSeats(all.state, map, at(2))), map);
});
test("passes are unique, don't reveal the invitation code and survive a new link", () => {
  const s = seedState(), refs = s.invitations.map(L.passRef);
  assert.equal(new Set(refs).size, refs.length);
  const i = inv(s, priya), r = good(L.replaceLink(s, i.id, at(1), "NEWCDE2345"));
  assert.equal(L.passRef(inv(r.state, "NEWCDE2345")), L.passRef(i)); assert.ok(!L.passRef(i).includes(i.code));
});
test("the calendar file uses Cape Town time and only includes what the guest is attending", () => {
  const s = seedState(), i = s.invitations.find((x) => x.household.includes("Campbell"))!;
  const file = calendar(s.events, i, 0, at(1).now);
  assert.match(file, /DTSTART:20271106T133000Z/); assert.equal(file.match(/BEGIN:VEVENT/g)!.length, 2); assert.ok(!file.includes("Sunset drinks"));
  assert.ok(file.split("\r\n").every((l) => l.length <= 75));
});
