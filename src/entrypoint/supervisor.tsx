"use client";
import { Lock, ShieldCheck, WifiOff } from "lucide-react";
import { useState } from "react";
import { find, guestOf, ledger, outcomes, reviews, settle, summary, undo, waiting } from "./logic";
import { clockText, doors, zones, type Outcome, type Review, type State } from "./model";
import { PIN, attempt, setDevice, supervisorName, useDemo, useDevice, useReady } from "./store";
import { CategoryChip, TopBar, useReason } from "./ui";

const kinds = { repeat: "Pass shown twice", conflict: "One pass, two doors", "walk-in": "Not on the list", help: "Help wanted" } as const;

function Case({ r, state }: { r: Review; state: State }) {
  const [pick, setPick] = useState<Outcome | "">(""), [error, setError] = useState("");
  const g = r.guest ? guestOf(state, r.guest) : undefined, seen = r.entries ? ledger(state).filter((e) => r.entries!.includes(e.id)) : [];
  return (
    <li className="card p-5 sm:p-7">
      <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); if (!pick) return setError("Choose what happened first."); const res = attempt((s) => settle(s, r.id, pick, supervisorName, String(new FormData(e.currentTarget).get("note") ?? ""))); setError(res.ok ? "" : res.error); }}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2"><span className="chip">{kinds[r.kind]}</span><span className="label">{doors[r.door].name} / {clockText(r.at)}</span></div>
        <div>
          <h2 className="text-2xl">{g?.name ?? r.person?.name}</h2>
          {g && <p className="mt-2 flex flex-wrap items-center gap-2"><CategoryChip g={g} /><span className="dim">{g.company}{g.table && ` · ${g.table}`}{g.phone && <> · phone ends <span className="mono">{g.phone.slice(-4)}</span></>}</span></p>}
          {r.person && <p className="mt-1 dim">{[r.person.company, r.person.phone].filter(Boolean).join(" · ")}</p>}
          <p className="mt-3 text-lg leading-snug">{r.detail}</p>
        </div>
        {seen.length > 0 && <ol className="grid gap-2 border-l-2 border-(--ink) pl-4">{seen.map((e) => <li key={e.id}><b className="mono">{clockText(e.at)}</b> {doors[e.door].name}{e.offline && <span className="ml-2 inline-flex items-center gap-1 font-semibold"><WifiOff className="size-4" aria-hidden="true" />no signal at the time</span>}</li>)}</ol>}
        {r.kind === "conflict" && <p className="dim">A door with no signal can&apos;t see what the other doors have done, so it couldn&apos;t have known. That&apos;s why this comes to you.</p>}
        <fieldset className="grid gap-2.5"><legend className="name">What happened?</legend>
          {outcomes[r.kind].map(([id, name, about]) => <label key={id} className="flex cursor-pointer gap-3 rounded-xl border-2 border-(--line) p-3.5 has-checked:border-(--ink) has-checked:bg-(--wash)"><input type="radio" name="outcome" value={id} checked={pick === id} onChange={() => { setPick(id); setError(""); }} className="mt-1 size-5 accent-black" /><span><b className="block">{name}</b><span className="dim">{about}</span></span></label>)}
        </fieldset>
        <div><label htmlFor={`note-${r.id}`} className="name">Note {pick === "decline" ? "(the door team reads this to the guest)" : "(optional)"}</label><input id={`note-${r.id}`} name="note" className="field" autoComplete="off" /></div>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="btn justify-self-start">Record the decision</button>
      </form>
    </li>
  );
}

function TakeBack({ state }: { state: State }) {
  const [q, setQ] = useState(""), [done, setDone] = useState(""), reason = useReason();
  const all = ledger(state), found = find(state, q, 5);
  return (
    <section aria-labelledby="back">
      <h2 id="back" className="text-2xl">Take back a check-in</h2>
      <p className="mt-2 dim">For when the wrong guest was tapped. They go back to &ldquo;not here yet&rdquo; and the change is recorded.</p>
      <label htmlFor="back-q" className="name mt-5">Find the guest</label>
      <input id="back-q" type="search" className="field" value={q} onChange={(e) => { setQ(e.target.value); setDone(""); }} placeholder="Name, company, phone or pass code" autoComplete="off" />
      {done && <p role="status" className="mt-3 font-semibold text-(--go)">{done}</p>}
      {q.trim().length >= 2 && <ul className="card rows mt-3" aria-live="polite">
        {!found.length && <li className="p-4 dim">Nobody on the list matches that.</li>}
        {found.map(({ guest: g }) => { const mine = all.filter((e) => e.guest === g.id && !state.undone[e.id]); return (
          <li key={g.id} className="px-4 py-3.5 sm:px-5"><p className="flex flex-wrap items-center gap-x-3 gap-y-1"><b className="text-lg">{g.name}</b><CategoryChip g={g} /><span className="dim">{g.company}</span></p>
            {mine.length ? <ul className="mt-2 grid gap-1.5">{mine.map((e) => <li key={e.id} className="flex flex-wrap items-center justify-between gap-3"><span><b className="mono">{clockText(e.at)}</b> {zones[e.zone].name}, at {doors[e.door].name.toLowerCase()}</span><button type="button" className="btn ghost small" onClick={() => reason.ask({ title: `Take back ${g.name}'s check-in?`, about: `${zones[e.zone].name}, ${clockText(e.at)}. Your name and the reason go on the record.`, action: "Take it back", run: (why) => { const r = attempt((s) => undo(s, e.id, supervisorName, why)); if (!r.ok) return r.error; setDone(`${g.name}'s check-in was taken back.`); return null; } })}>Take back</button></li>)}</ul> : <p className="mt-1 dim">Not checked in anywhere.</p>}
          </li>); })}
      </ul>}
      {reason.element}
    </section>
  );
}

export function Supervisor() {
  const ready = useReady(), state = useDemo(), { supervisor } = useDevice(), [bad, setBad] = useState(false);
  if (!ready) return <><TopBar /><main id="main" tabIndex={-1} className="page grow py-10" /></>;
  if (!supervisor) return (
    <><TopBar /><main id="main" tabIndex={-1} className="page grid grow place-items-center py-12">
      <form className="card grid w-full max-w-md gap-5 p-6 sm:p-9" onSubmit={(e) => { e.preventDefault(); if (new FormData(e.currentTarget).get("pin") === PIN) setDevice({ supervisor: true }); else setBad(true); }}>
        <Lock className="size-8" aria-hidden="true" />
        <div><h1 className="text-3xl">Supervisors only</h1><p className="mt-2 dim">Decisions made here change who gets in, and every one is recorded with a name.</p></div>
        <div><label htmlFor="gate-pin" className="name">Supervisor PIN</label><input id="gate-pin" name="pin" type="password" inputMode="numeric" autoComplete="off" required autoFocus className="field mono tracking-[0.4em]" aria-invalid={bad} aria-describedby={bad ? "gate-bad" : undefined} />{bad && <p id="gate-bad" role="alert" className="error mt-2">That PIN isn&apos;t right. Try again.</p>}</div>
        <button className="btn">Open</button>
      </form>
    </main></>
  );
  const all = reviews(state), open = all.filter((r) => !r.done), done = all.filter((r) => r.done), sum = summary(state), record = [...state.audit].reverse();
  return (
    <>
      <TopBar />
      <main id="main" tabIndex={-1} className="page grow py-7 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="label flex items-center gap-2"><ShieldCheck className="size-4" aria-hidden="true" />Signed in as {supervisorName.split(",")[0]}</p><h1 className="mt-2 text-4xl sm:text-5xl">{open.length ? `${open.length} ${open.length === 1 ? "thing needs" : "things need"} you` : "Nothing needs you right now"}</h1></div>
          <button type="button" className="btn ghost small" onClick={() => setDevice({ supervisor: false })}><Lock className="size-4" aria-hidden="true" />Lock</button>
        </div>
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <div className="grid gap-10">
            {open.length > 0 ? <ul className="grid gap-4" aria-label="Waiting for a decision">{open.map((r) => <Case key={r.id} r={r} state={state} />)}</ul> : <p className="card p-6 text-lg dim">When a door team asks for you, or a pass turns up at two doors, it appears here.</p>}
            <TakeBack state={state} />
          </div>
          <div className="grid gap-9">
            <section aria-labelledby="sv-doors"><h2 id="sv-doors" className="label">Doors</h2>
              <ul className="card rows mt-2">{sum.doors.map((d) => <li key={d.id} className="flex items-center justify-between gap-3 px-4 py-3"><span><b>{d.name}</b><span className="block text-sm dim">{d.count.toLocaleString("en-GB")} let in</span></span><span className="state" data-s={!d.open ? "idle" : d.offline ? "warn" : "good"}>{!d.open ? `Opens ${clockText(zones[d.zone].opens)}` : d.offline ? <><WifiOff className="size-4" aria-hidden="true" />No signal, {waiting(state, d.id)} saved</> : <><span className="dot" />Connected</>}</span></li>)}</ul>
            </section>
            <section aria-labelledby="sv-done"><h2 id="sv-done" className="label">Dealt with tonight</h2>
              {done.length ? <ul className="card rows mt-2">{done.map((r) => <li key={r.id} className="px-4 py-3"><p className="font-semibold">{(r.guest ? guestOf(state, r.guest)?.name : r.person?.name)}: {outcomes[r.kind].find(([o]) => o === r.done!.outcome)?.[1].toLowerCase()}</p><p className="text-sm dim">{clockText(r.done!.at)} · {r.done!.by.split(",")[0]}{r.done!.note && ` · ${r.done!.note}`}</p></li>)}</ul> : <p className="mt-2 dim">Nothing yet.</p>}
            </section>
            <section aria-labelledby="sv-record"><h2 id="sv-record" className="label">The record</h2>
              {record.length ? <ol className="card rows mt-2">{record.map((a, i) => <li key={i} className="px-4 py-3"><p>{a.what}</p><p className="text-sm dim"><span className="mono">{clockText(a.at)}</span> · {a.who}</p></li>)}</ol> : <p className="mt-2 dim">No corrections, overrides or refused copies so far. Each one is listed here with a name, a time and a reason, and can&apos;t be edited.</p>}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
