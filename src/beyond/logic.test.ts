import assert from "node:assert/strict";
import { test } from "node:test";
import { sessions } from "./data.ts";
import { ask, checkModel, clashes, editProfile, editSummary, engagement, enquire, ics, leaveCard, maker, next, plan, rate, reply, save, search, seat, seatsLeft, see, seedState, shown, signIn, submitModel, tally, vote, when, exhibit, type Result } from "./logic.ts";
import { NOW, clock, day, type State } from "./model.ts";

const must = (r: Result): State => { assert.ok(r.ok, r.ok ? "" : r.error); return r.state; };
const no = (r: Result, text: RegExp, field?: string) => { assert.ok(!r.ok); if (!r.ok) { assert.match(r.error, text); if (field) assert.equal(r.field, field); } };
const q = { exhibit: "tide", name: " Ana  Ruiz ", email: "Ana@Example.com ", message: "Do you ship to Chile, and how long does it take?", consent: true };

test("saving an exhibit twice takes it off again, and never duplicates", () => {
  let s = must(save(seedState(), "tide")); assert.deepEqual(s.saved, ["tide"]);
  s = must(save(s, "fold")); s = must(save(s, "tide")); assert.deepEqual(s.saved, ["fold"]);
  no(save(s, "nope"), /isn't in the exhibition/);
});
test("what you've seen is remembered, newest first, once each", () => {
  const s = see(see(see(seedState(), "tide"), "fold"), "tide"); assert.deepEqual(s.seen, ["tide", "fold"]);
  assert.equal(see(s, "tide"), s); assert.equal(see(s, "nope"), s);
  assert.equal(next(s)?.space, "showcase"); assert.ok(!s.seen.includes(next(s)!.id));
  assert.equal(next(seedState()), undefined);
});
test("a session is past, live, soon or later", () => {
  const by = (id: string) => when(sessions.find((x) => x.id === id)!);
  assert.equal(by("film"), "past"); assert.equal(by("repair"), "live"); assert.equal(by("chair"), "soon"); assert.equal(by("close"), "later");
});
test("two sessions at once are both kept, and the visitor is told", () => {
  let s = must(plan(seedState(), "light")); const r = plan(s, "visit"); s = must(r);
  assert.ok(r.ok && /overlaps with "Light without waste"/.test(r.note!));
  assert.equal(clashes(s).length, 1); assert.deepEqual(clashes(s)[0].map((x) => x.id), ["light", "visit"]);
  s = must(plan(s, "visit")); assert.equal(clashes(s).length, 0); assert.deepEqual(s.sessions, ["light"]);
  const past = plan(s, "film"); assert.ok(past.ok && /Watch again/.test(past.note!));
});
test("times are shown in the visitor's own zone", () => {
  const x = sessions.find((y) => y.id === "repair")!;
  assert.equal(clock(x.start, "UTC"), "14:30"); assert.equal(clock(x.start, "Africa/Lagos"), "15:30"); assert.equal(clock(x.start, "America/Los_Angeles"), "07:30");
  assert.equal(day(x.start, "Asia/Tokyo"), "Sat 6 May"); assert.equal(clock(x.start, "Asia/Tokyo"), "23:30");
  assert.equal(day(sessions.find((y) => y.id === "chair")!.start, "Asia/Tokyo"), "Sun 7 May");
});
test("an enquiry needs a name, an email, a message and permission", () => {
  no(enquire(seedState(), { ...q, name: " " }), /your name/, "name");
  no(enquire(seedState(), { ...q, email: "ana@example" }), /doesn't look complete/, "email");
  no(enquire(seedState(), { ...q, message: "Hi" }), /little more/, "message");
  no(enquire(seedState(), { ...q, message: "x".repeat(1012) }), /12 characters too long/, "message");
  no(enquire(seedState(), { ...q, consent: false }), /Nord & Nook/, "consent");
  no(enquire(seedState(), { ...q, exhibit: "nope" }), /isn't in the exhibition/);
});
test("an enquiry is tidied, kept once and remembers who sent it", () => {
  const s = must(enquire(seedState(), q));
  assert.equal(s.enquiries.length, 1); assert.equal(s.enquiries[0].name, "Ana Ruiz"); assert.equal(s.enquiries[0].email, "ana@example.com"); assert.equal(s.enquiries[0].at, NOW);
  assert.deepEqual(s.profile, { name: "Ana Ruiz", email: "ana@example.com" });
  no(enquire(s, { ...q, message: "  do you ship to CHILE, and how long does it take? " }), /already sent this/, "message");
  assert.equal(must(enquire(s, { ...q, message: "Can I buy a spare shade on its own?" })).enquiries.length, 2);
  assert.equal(must(enquire(s, { ...q, exhibit: "fold" })).enquiries.length, 2);
});
test("the exhibitor sees the enquiry, answers once, and the visitor sees the reply", () => {
  let s = must(enquire(see(must(save(seedState(), "tide")), "tide"), q)); const e = engagement(s, "nord");
  assert.equal(e.inbox.length, 1); assert.equal(e.views, exhibit("tide")!.views + 1); assert.equal(e.saves, exhibit("tide")!.saves + 1);
  assert.equal(engagement(s, "plana").inbox.length, 0);
  no(reply(s, e.inbox[0].id, " "), /Write a reply/);
  s = must(reply(s, e.inbox[0].id, "Yes, two weeks.")); assert.equal(s.enquiries[0].reply?.text, "Yes, two weeks.");
  no(reply(s, e.inbox[0].id, "Again"), /already been answered/); no(reply(s, "nope", "Hello there"), /isn't here/);
});
test("signing in checks the name and email", () => {
  no(signIn(seedState(), { name: "A", email: "a@b.co" }), /name/, "name"); no(signIn(seedState(), { name: "Ana", email: "ana" }), /doesn't look complete/, "email");
  assert.deepEqual(must(signIn(seedState(), { name: "Ana  Ruiz", email: " ANA@b.co" })).profile, { name: "Ana Ruiz", email: "ana@b.co" });
});
test("a poll counts one answer each, which can be changed", () => {
  const before = tally(seedState(), "p-repair"); assert.equal(before.mine, undefined);
  let s = must(vote(seedState(), "p-repair", 0)); assert.equal(tally(s, "p-repair").total, before.total + 1); assert.equal(tally(s, "p-repair").votes[0], before.votes[0] + 1);
  s = must(vote(s, "p-repair", 2)); const t = tally(s, "p-repair"); assert.equal(t.total, before.total + 1); assert.equal(t.votes[0], before.votes[0]); assert.equal(t.votes[2], before.votes[2] + 1);
  assert.ok(Math.abs(t.share.reduce((a, b) => a + b, 0) - 100) <= 2);
  no(vote(s, "p-repair", 9), /closed/); no(vote(s, "nope", 0), /closed/);
});
test("questions are short, asked once and only while the session is open", () => {
  no(ask(seedState(), "repair", "Why?"), /Write your question/); no(ask(seedState(), "repair", "x".repeat(300)), /20 characters too long/); no(ask(seedState(), "film", "Is there a longer cut of this?"), /ended/);
  const s = must(ask(seedState(), "repair", "Do people really   repair their lamps?")); assert.equal(s.questions[0].text, "Do people really repair their lamps?");
  no(ask(s, "repair", "do people really repair their lamps?"), /already asked/);
});
test("lounge tables are small, need a name and can be given back", () => {
  no(seat(seedState(), "t-material"), /Sign in first/);
  let s = must(signIn(seedState(), { name: "Ana Ruiz", email: "ana@b.co" }));
  no(seat(s, "t-price"), /full/); assert.equal(seatsLeft(s, "t-material"), 3);
  s = must(seat(s, "t-material")); assert.equal(seatsLeft(s, "t-material"), 2); s = must(seat(s, "t-material")); assert.equal(seatsLeft(s, "t-material"), 3);
  no(leaveCard(s, { role: "Buyer", topic: "Lighting for small shops", consent: false }), /Tick the box/, "consent");
  no(leaveCard(seedState(), { role: "Buyer", topic: "Lighting for small shops", consent: true }), /Sign in first/);
  assert.deepEqual(must(leaveCard(s, { role: " Buyer ", topic: "Lighting for small shops", consent: true })).card, { role: "Buyer", topic: "Lighting for small shops" });
});
test("feedback takes a whole rating from 1 to 5", () => {
  no(rate(seedState(), { rating: 0, text: "" }), /1 to 5/); no(rate(seedState(), { rating: 2.5, text: "" }), /1 to 5/);
  assert.deepEqual(must(rate(seedState(), { rating: 5, text: " Lovely " })).feedback, { rating: 5, text: "Lovely" });
});
test("an exhibitor's edits are checked, then shown to the public", () => {
  const p = { tagline: "Lamps you can mend with a coin.", about: "Nord & Nook makes lamps in small batches, and sells every part separately.", site: "https://nordandnook.example", email: "studio@nordandnook.example" };
  no(editProfile(seedState(), { ...p, site: "nordandnook.example" }), /https:\/\//, "site"); no(editProfile(seedState(), { ...p, site: "http://nordandnook.example" }), /https:\/\//, "site");
  no(editProfile(seedState(), { ...p, tagline: "x".repeat(95) }), /5 characters too long/, "tagline"); no(editProfile(seedState(), { ...p, about: "Short." }), /little more/, "about");
  let s = must(editProfile(seedState(), p)); assert.equal(maker(s, "nord").tagline, p.tagline); assert.equal(maker(s, "plana").tagline, maker(seedState(), "plana").tagline);
  no(editSummary(s, "fold", "A chair that somebody else made, not us."), /only change your own/); no(editSummary(s, "tide", "Too short"), /sentence/);
  s = must(editSummary(s, "tide", "A lamp that opens with a coin and lasts decades.")); assert.equal(shown(s, exhibit("tide")!).summary, "A lamp that opens with a coin and lasts decades."); assert.equal(search(s, { q: "decades" }).length, 1);
});
test("a 3D model is checked before it's accepted", () => {
  assert.match(checkModel({ name: "lamp.obj", size: 10 })!, /\.glb/); assert.match(checkModel({ name: "lamp.glb", size: 0 })!, /empty/); assert.match(checkModel({ name: "lamp.glb", size: 40 * 1048576 })!, /40 MB/);
  assert.equal(checkModel({ name: "Lamp.GLB", size: 2048 }), null);
  no(submitModel(seedState(), "fold", { name: "a.glb", size: 10 }), /only change your own/); no(submitModel(seedState(), "tide", { name: "a.zip", size: 10 }), /\.glb/, "model");
  assert.equal(must(submitModel(seedState(), "tide", { name: "tide.glb", size: 2048 })).edits.model!.tide.state, "in review");
});
test("search forgives accents, spelling and half-typed words", () => {
  const ids = (q: string, space?: string) => search(seedState(), { q, space }).map((x) => x.id);
  assert.deepEqual(ids("sao paulo"), ["fold"]); assert.deepEqual(ids("Reykjavik"), ["kelp"]); assert.ok(ids("alumnium").includes("fold")); assert.ok(ids("lamp").includes("tide"));
  assert.deepEqual(ids("repair"), ["tide", "orbit"]); assert.deepEqual(ids("paper kyoto"), ["moon"]); assert.deepEqual(ids("zzzz"), []);
  assert.equal(ids("").length, 12); assert.equal(ids("", "gallery").length, 4); assert.deepEqual(ids("glass", "showcase"), []);
  assert.deepEqual(search(must(save(seedState(), "moon")), { saved: true }).map((x) => x.id), ["moon"]);
});
test("a calendar entry is in UTC and escapes punctuation", () => {
  const t = ics(sessions.find((x) => x.id === "repair")!, "https://example.com/beyond/programme");
  assert.match(t, /DTSTART:20280506T143000Z/); assert.match(t, /DTEND:20280506T151500Z/); assert.match(t, /SUMMARY:Designing for repair \(Form & Future 2028\)/); assert.match(t, /sells every part of every lamp\\, what/); assert.ok(t.includes("\r\n"));
});
