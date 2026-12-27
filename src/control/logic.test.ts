import assert from "node:assert/strict";
import { test } from "node:test";
import { act, addTasks, alerts, alertsFor, assign, assignRoom, decide, deadlines, forecast, freeRooms, seedState, setAside, setStatus, summary, tasksFor, vendorsFor, whatIf, zoneStatus, active } from "./logic.ts";
import { access, roleIds, seesGuests, seesMoney, zoneIds, type State } from "./model.ts";

const ok = (r: ReturnType<typeof act>): State => { assert.ok(r.ok, r.ok ? "" : r.error); return r.state; };
const error = (r: ReturnType<typeof act>) => { assert.ok(!r.ok); return r.error; };
const ids = (s: State) => alerts(s).map((a) => a.id);

test("the data hangs together", () => {
  const s = seedState(), known = new Set([...s.tasks.map((t) => t.id), ...s.deliveries.map((d) => d.id)]);
  assert.equal(new Set(s.tasks.map((t) => t.id)).size, s.tasks.length);
  for (const t of s.tasks) for (const a of t.after ?? []) assert.ok(known.has(a), `${t.id} waits for ${a}`);
  for (const x of s.sessions) { for (const n of x.needs ?? []) assert.ok(known.has(n)); for (const p of x.speakers) assert.ok(s.speakers.some((o) => o.id === p)); assert.ok(x.end > x.start); }
  for (const d of s.deliveries) assert.ok(s.vendors.some((v) => v.id === d.vendor));
  for (const e of s.expenses) assert.ok(s.lines.some((l) => l.id === e.budget));
  // no room is double-booked to begin with
  for (const x of s.sessions) if (x.room) assert.ok(freeRooms(s, x).includes(x.room), x.id);
});

test("alerts are ranked, and each has a reason, an owner and something to do", () => {
  const list = alerts(seedState());
  assert.deepEqual(list.filter((a) => a.level === 1).map((a) => a.id).sort(), ["agreement-sentinel", "delivery-d-led", "slides-imani", "task-t-fire"]);
  assert.ok(list.length <= 12, "few enough to read");
  for (const a of list) { assert.ok(a.what.length > 10 && a.why.length > 30, a.id); assert.ok(a.owner); assert.ok(a.actions.length >= 1, a.id); }
  for (let i = 1; i < list.length; i++) assert.ok(list[i].level >= list[i - 1].level);
  // a task that only exists to fix an alert isn't reported twice
  for (const t of ["t-slides", "t-room", "t-scan", "t-contract", "t-chase"]) assert.ok(!ids(seedState()).includes(`task-${t}`));
});

test("fixing the cause clears the alert and finishes its task", () => {
  let s = seedState();
  s = ok(act(s, { kind: "confirm", delivery: "d-led" }, "director"));
  assert.ok(!ids(s).includes("delivery-d-led"));
  assert.equal(s.tasks.find((t) => t.id === "t-chase")!.status, "done");
  s = ok(act(s, { kind: "slides", speaker: "imani" }, "ops"));
  assert.equal(s.tasks.find((t) => t.id === "t-slides")!.status, "done");
  s = ok(act(s, { kind: "swap", device: "sc-7" }, "registration"));
  assert.equal(s.devices.filter((d) => d.state === "ready").length, 12);
  assert.equal(s.tasks.find((t) => t.id === "t-scan")!.status, "done");
  s = ok(act(s, { kind: "told", session: "s-machines" }, "ops"));
  s = ok(act(s, { kind: "waitlist", category: "delegate" }, "registration"));
  s = ok(act(s, { kind: "room", session: "s-change", room: "forum" }, "ops"));
  assert.equal(s.tasks.find((t) => t.id === "t-room")!.status, "done");
  assert.deepEqual(ids(s).filter((i) => /slides|device|change|places|room/.test(i)), []);
  assert.ok(s.log.length > seedState().log.length + 5);
});

test("each role sees its own part, and nothing else", () => {
  const s = seedState();
  assert.equal(tasksFor(s, "director").length, s.tasks.length);
  assert.ok(tasksFor(s, "volunteer").every((t) => t.owner === "ravi") && tasksFor(s, "volunteer").length === 3);
  assert.ok(tasksFor(s, "registration").every((t) => t.dept === "Registration"));
  assert.ok(vendorsFor(s, "vendors").every((v) => v.coordinator === "sofia") && vendorsFor(s, "vendors").length < s.vendors.length);
  assert.equal(vendorsFor(s, "volunteer").length, 0);
  assert.deepEqual(roleIds.filter(seesMoney), ["director", "finance"]);
  assert.deepEqual(roleIds.filter(seesGuests), ["director", "registration"]);
  assert.equal(access("ops", "budget"), undefined);
  assert.deepEqual(alertsFor(s, "volunteer"), []);
  assert.deepEqual(alertsFor(s, "vendors").map((a) => a.id).sort(), ["delivery-d-badges", "delivery-d-led"]);
  assert.deepEqual(alertsFor(s, "finance").map((a) => a.id), ["agreement-sentinel", "approvals"]);
  assert.ok(alertsFor(s, "registration").every((a) => a.areas.includes("guests") || a.areas.includes("team")));
  assert.ok(alertsFor(s, "ops").every((a) => !a.areas.includes("budget") || a.areas.includes("vendors")));
  // nobody is offered a button they can't use
  for (const r of roleIds) for (const a of alertsFor(s, r)) for (const x of a.actions) assert.ok(access(r, x.area), `${r} ${a.id} ${x.label}`);
  assert.ok(deadlines(s, "volunteer").length > 0 && deadlines(s, "volunteer").every((d) => d.who === "Ravi Shah"));
});

test("people can only change what's theirs", () => {
  const s = seedState();
  assert.match(error(setStatus(s, "t-led", "doing", "volunteer")), /can't change this task/);
  assert.match(error(setStatus(s, "t-led", "doing", "vendors")), /can't change/);
  assert.ok(setStatus(s, "t-route", "done", "volunteer").ok);
  assert.match(error(assign(s, "t-route", "zara", "volunteer")), /Only the director/);
  assert.ok(assign(s, "t-route", "zara", "ops").ok);
  assert.match(error(act(s, { kind: "confirm", delivery: "d-kitchen" }, "vendors")), /Yusuf Al Amiri/);
  assert.match(error(decide(s, "e-shade", true, "ops")), /Only the finance lead/);
  assert.match(error(act(s, { kind: "swap", device: "sc-7" }, "ops")), /registration lead/);
  assert.match(error(assignRoom(s, "s-change", "forum", "registration")), /programme and operations/);
});

test("a task can't be finished before what it waits for", () => {
  let s = seedState();
  assert.match(error(setStatus(s, "t-led", "done", "director")), /waiting for "LED wall, 14 m by 6 m from Falcon Staging"/);
  assert.match(error(setStatus(s, "t-fire", "blocked", "director")), /what's blocking/);
  s = ok(act(s, { kind: "received", delivery: "d-led" }, "vendors"));
  s = ok(setStatus(s, "t-led", "done", "director"));
  assert.match(s.log[0].text, /Finished "Hang the LED wall"/);
  assert.equal(summary(s).done, summary(seedState()).done + 1);
});

test("a room can't be double-booked", () => {
  const s = seedState();
  assert.match(error(assignRoom(s, "s-change", "main", "director")), /already has "Building teams across time zones"/);
  const r = assignRoom(s, "s-change", "salon", "director");
  assert.ok(r.ok && /seats 120, and 420 are expected/.test(r.note ?? ""));
  assert.deepEqual(freeRooms(s, s.sessions.find((x) => x.id === "s-change")!), ["forum", "salon"]);
});

test("approving a request moves the budget, and signing the contract clears its alert", () => {
  let s = seedState();
  assert.match(error(decide(s, "e-shade", false, "finance")), /Say why/);
  s = ok(decide(s, "e-security", true, "finance"));
  assert.equal(s.lines.find((l) => l.id === "staff")!.committed, 330000);
  assert.equal(s.vendors.find((v) => v.id === "sentinel")!.agreement, "signed");
  assert.equal(s.tasks.find((t) => t.id === "t-contract")!.status, "done");
  assert.ok(!ids(s).includes("agreement-sentinel"));
  assert.match(error(decide(s, "e-security", true, "finance")), /already approved/);
  s = ok(decide(s, "e-shade", false, "director", "Use the sails from the yard"));
  assert.equal(s.lines.find((l) => l.id === "venue")!.committed, 588000);
});

test("setting an alert aside hides it without losing it", () => {
  let s = seedState();
  const all = alertsFor(s, "director");
  s = setAside(s, all[0].id, "layla", all[0].what);
  assert.equal(active(s, alertsFor(s, "director")).length, all.length - 1);
  assert.equal(alertsFor(s, "director").length, all.length);
});

test("the forecast follows the chain", () => {
  const s = seedState(), at = forecast(s), late = forecast(s, { "d-led": 24 });
  assert.equal(at("t-led"), 26);
  assert.equal(at("t-deck"), -Infinity);
  assert.ok(at("t-rehearse") < s.tasks.find((t) => t.id === "t-rehearse")!.due);
  assert.equal(late("t-led"), 50);
  assert.ok(late("t-rehearse") > 58);
});

test("what if a delivery is late: small delays are absorbed, large ones reach the keynote", () => {
  const s = seedState(), small = whatIf(s, { kind: "late", delivery: "d-led", hours: 3 }), big = whatIf(s, { kind: "late", delivery: "d-led", hours: 24 });
  assert.ok(small.calm, small.headline);
  assert.ok(!big.calm);
  assert.ok(big.sessions.some((x) => x.id === "s-open" && /before the stage is ready/.test(x.text)));
  assert.ok(big.tasks.some((t) => t.id === "t-led") && big.people.includes("marcus") && big.steps.length >= 2);
  const mid = whatIf(s, { kind: "late", delivery: "d-led", hours: 12 });
  assert.ok(mid.tasks.length && mid.sessions.every((x) => /Still safe/.test(x.text)), mid.headline);
});

test("what if a speaker can't come, a zone closes, more people register or a session overruns", () => {
  const s = seedState();
  const imani = whatIf(s, { kind: "speaker", speaker: "imani" });
  assert.match(imani.headline, /1 session loses its only speaker, with 2,300 people expected/);
  assert.ok(imani.tasks.some((t) => t.id === "t-slides" && /No longer needed/.test(t.text)));
  const karim = whatIf(s, { kind: "speaker", speaker: "karim" });
  assert.ok(karim.sessions.length === 4 && karim.sessions.some((x) => /one voice short/.test(x.text)));
  const stage = whatIf(s, { kind: "zone", zone: "stage", day: 0 });
  assert.ok(stage.sessions.length === 4 && /no other room is big enough/.test(stage.headline));
  const forum = whatIf(s, { kind: "zone", zone: "expo", day: 2 });
  assert.match(forum.sessions[0].text, /Could move to/);
  const surge = whatIf(s, { kind: "surge", percent: 10 });
  assert.ok(surge.facts.some((f) => /Delegates: 3,414 would want 3,200 places/.test(f)) && surge.facts.some((f) => /4,200 badges are ordered/.test(f)));
  assert.ok(whatIf(s, { kind: "surge", percent: 1 }).facts.every((f) => !/Delegates/.test(f)));
  const over = whatIf(s, { kind: "behind", session: "s-open", minutes: 30 });
  assert.match(over.sessions[0].text, /Starts at 11:25, not 11:15/);
  assert.ok(whatIf(s, { kind: "behind", session: "s-open", minutes: 10 }).sessions.every((x) => x.id !== "s-zones"));
  // a what-if never changes the record
  assert.deepEqual(s, seedState());
});

test("steps from a what-if become real tasks, once", () => {
  let s = seedState();
  const steps = whatIf(s, { kind: "late", delivery: "d-led", hours: 24 }).steps;
  assert.match(error(addTasks(s, steps, "finance", "x")), /Only the director/);
  s = ok(addTasks(s, steps, "director", "LED wall 24 h late"));
  assert.equal(s.tasks.length, seedState().tasks.length + steps.length);
  assert.match(error(addTasks(s, steps, "director", "again")), /already on the board/);
});

test("every zone has a status that matches what's raised there", () => {
  const s = seedState();
  for (const z of zoneIds) { const st = zoneStatus(s, z); assert.ok(["act", "watch", "clear"].includes(st.level)); assert.equal(st.level === "clear", st.raised.length === 0); }
  assert.equal(zoneStatus(s, "stage").level, "act");
  const sum = summary(s);
  assert.equal(sum.taken, 4154);
  assert.equal(sum.plan, 2500000);
});
