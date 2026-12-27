"use client";
import { useState } from "react";
import { clock, fullDate, longDay, when } from "../format";
import { changeEvent, remind, remindable, schedule, setRepliesOpen, unschedule } from "../logic";
import type { EventId } from "../model";
import { as, update, useWedding } from "../store";
import { useDesk } from "./frame";

export function Messages() {
  const state = useWedding();
  const { run, who, say } = useDesk();
  const [now] = useState(() => new Date().toISOString());
  const { due, resting } = remindable(state, now);
  const [date, setDate] = useState("");
  const [id, setId] = useState<EventId>("ceremony");
  const event = state.events.find((e) => e.id === id)!;
  const [edit, setEdit] = useState<{ start: string; place: string } | null>(null);
  const [reason, setReason] = useState("");
  const next = edit ?? { start: event.start, place: event.place };
  const told = state.invitations.filter((i) => i.events.includes(id) && !(i.reply && Object.values(i.reply.guests).every((g) => !g.going?.length))).length;
  const same = next.start === event.start && next.place.trim() === event.place;
  const pick = (e: EventId) => { setId(e); setEdit(null); };

  return (
    <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
      <div className="space-y-14">
        <section>
          <h1 className="h2">Messages</h1>
          <h2 className="h3 mt-8">Remind people who haven&apos;t replied</h2>
          <p className="mt-3">{due.length ? `${due.length} ${due.length === 1 ? "household is" : "households are"} waiting to reply.` : "There's nobody to remind right now."} {resting > 0 && `${resting} had a reminder in the last three days, so they'll be left alone.`} Anyone who has replied is never reminded.</p>
          <button type="button" className="btn small mt-4" disabled={!due.length} onClick={() => run((s, c) => remind(s, due.map((i) => i.id), c), `Reminder sent to ${due.length} ${due.length === 1 ? "household" : "households"}`)}>Remind them now</button>
          <h3 className="plain mt-8">Planned reminders</h3>
          <ul className="mt-2">{state.scheduled.length === 0 && <li className="text-moss">None planned.</li>}{state.scheduled.map((s) => <li key={s.id} className="flex items-center justify-between border-b border-rule py-2"><span>{fullDate(s.date)}</span><button type="button" className="link min-h-11" onClick={() => { update((x) => unschedule(x, s.id, as(who))); say("Reminder cancelled"); }}>Cancel<span className="sr-only"> the reminder on {fullDate(s.date)}</span></button></li>)}</ul>
          <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (run((s, c) => schedule(s, date, c))) setDate(""); }}>
            <label className="flex-1"><span className="mb-1 block text-sm font-semibold">Add a date</span><input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></label><button className="btn small quiet min-h-[3.1rem]!">Plan it</button>
          </form>
          <p className="mt-2 text-sm text-moss">The list is worked out on the day, so people who reply before then won&apos;t get it. Planned dates are saved in this demo but nothing is sent.</p>
        </section>

        <section>
          <h2 className="h3">Replies</h2>
          <p className="mt-3">{state.repliesOpen ? "Guests can reply and change their answers." : "Closed. Guests can read their invitation, and are asked to contact you about changes. You can still change replies for them."}</p>
          <button type="button" className="btn small quiet mt-4" onClick={() => { update((s) => setRepliesOpen(s, !s.repliesOpen, as(who))); say(state.repliesOpen ? "Replies are closed" : "Replies are open again"); }}>{state.repliesOpen ? "Close replies" : "Open replies again"}</button>
        </section>
      </div>

      <div className="space-y-14">
        <section className="bg-white p-6 sm:p-8">
          <h2 className="h3">Change a time or place</h2>
          <p className="mt-2">Everyone invited to that part is told, and sees the old details beside the new ones.</p>
          <form className="mt-6 space-y-5" onSubmit={(e) => { e.preventDefault(); if (run((s, c) => changeEvent(s, id, next, reason, c))) { setEdit(null); setReason(""); } }}>
            <label className="block"><span className="font-semibold">Which part</span><select className="input mt-2" value={id} onChange={(e) => pick(e.target.value as EventId)}>{state.events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
            <label className="block"><span className="font-semibold">Starts, in Cape Town time</span><input type="datetime-local" className="input mt-2" value={next.start} onChange={(e) => setEdit({ ...next, start: e.target.value })} /></label>
            <label className="block"><span className="font-semibold">Where</span><input className="input mt-2" maxLength={120} value={next.place} onChange={(e) => setEdit({ ...next, place: e.target.value })} /></label>
            <label className="block"><span className="font-semibold">Why, in a sentence guests will read</span><input className="input mt-2" maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
            {id === "ceremony" && <button type="button" className="link block min-h-11" onClick={() => { setEdit({ ...next, place: "The marquee, Lelievlei House" }); setReason("The wind is too strong for the garden, so we're moving a few steps under cover."); }}>Fill in the windy-day plan</button>}
            {!same && next.start && <div className="border-l-4 border-bloom bg-shell px-4 py-3"><p className="font-semibold">{told} households will read:</p><p className="mt-1">{event.name} is now at {clock(next.start)} on {longDay(next.start)}, at {next.place}. {reason}</p></div>}
            <button className="btn" disabled={same}>Save and tell {told} households</button>
          </form>
        </section>
        <section>
          <h2 className="h3">Sent</h2>
          <p className="mt-2 text-sm text-moss">In this demo messages are only listed here. None are delivered.</p>
          {state.outbox.length === 0 ? <p className="mt-4">Nothing sent yet.</p> : <ul className="mt-4 max-h-[30rem] overflow-y-auto border-b border-rule" tabIndex={0} aria-label="Sent messages">{state.outbox.slice(0, 60).map((m) => <li key={m.id} className="border-t border-rule py-3"><p className="font-semibold">{m.subject}</p><p className="text-sm text-moss">{m.to}, {when(m.at)}</p><p className="mt-1">{m.body}</p></li>)}</ul>}
        </section>
      </div>
    </div>
  );
}
