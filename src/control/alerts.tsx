"use client";
import { ArrowUpRight, ChevronRight, Clock3, Hand } from "lucide-react";
import Link from "next/link";
import { act, bringBack, setAside, take, type Alert } from "./logic";
import { clock, dayOf, first, people, roles, type Role, type State } from "./model";
import { update } from "./store";
import { Face, flash, run } from "./ui";

const levelName = { 1: "Decide now", 2: "Today", 3: "Watching" } as const;

/** The four things every alert answers: what happened, why it matters, who's responsible and what you can do. */
function Body({ a, state, role }: { a: Alert; state: State; role: Role }) {
  const me = roles[role].person, taken = state.taken[a.id], aside = a.id in state.later;
  return (
    <div className="four">
      <div>
        <h4 className="label">Why it matters</h4>
        <p className="mt-1.5 text-[0.9375rem] leading-relaxed">{a.why}</p>
        <h4 className="label mt-4">What you can do</h4>
        <p className="mt-2 flex flex-wrap gap-2">
          {a.actions.map((x, i) => x.run.kind === "link"
            ? <Link key={x.label} href={x.run.href} className="btn line">{x.label}<ArrowUpRight className="size-4" aria-hidden="true" /></Link>
            : <button key={x.label} type="button" className={`btn ${i ? "line" : ""}`} onClick={() => run((s) => act(s, x.run, role), "Done. It's in the activity log.")}>{x.label}</button>)}
          {!a.actions.length && <span className="dim">Nothing from your seat. {first(a.owner)} has it.</span>}
        </p>
      </div>
      <div>
        <h4 className="label">Who&apos;s responsible</h4>
        <p className="mt-2 flex items-center gap-2.5"><Face who={a.owner} size={34} /><span className="leading-tight"><b className="block font-semibold">{people[a.owner].name}</b><span className="dim block text-[0.8125rem]">{people[a.owner].job}</span></span></p>
        {taken && taken !== a.owner && <p className="mt-2 text-[0.8125rem]"><b className="font-semibold">{people[taken].name}</b> has picked this up.</p>}
        <p className="mt-3 flex flex-wrap gap-1">
          {taken !== me && a.owner !== me && <button type="button" className="btn quiet" onClick={() => { update((s) => take(s, a.id, me, a.what)); flash(`${first(a.owner)} and the director can see you've picked this up.`); }}><Hand className="size-4" aria-hidden="true" />I&apos;ll take this</button>}
          {aside
            ? <button type="button" className="btn quiet" onClick={() => update((s) => bringBack(s, a.id))}>Bring back</button>
            : <button type="button" className="btn quiet" onClick={() => { update((s) => setAside(s, a.id, me, a.what)); flash("Set aside. You'll find it under \"Set aside\" below."); }}><Clock3 className="size-4" aria-hidden="true" />Set aside until tomorrow</button>}
        </p>
      </div>
    </div>
  );
}
const due = (a: Alert, s: State) => (a.by < s.now ? "Overdue" : `By ${dayOf(a.by) === dayOf(s.now) ? "" : `${dayOf(a.by)} `}${clock(a.by)}`);

/** Open by default, for the few things that need a decision now. */
export function AlertCard({ a, state, role }: { a: Alert; state: State; role: Role }) {
  return (
    <article className="panel alert @container p-5 pl-6 sm:p-6 sm:pl-7" data-level={a.level} id={a.id}>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="pill" data-tone={a.level === 1 ? "act" : "watch"}>{levelName[a.level]}</span><span className="num dim text-[0.8125rem]">{due(a, state)}</span></p>
      <h3 className="mt-2.5 text-[1.1875rem] font-semibold leading-snug tracking-tight">{a.what}</h3>
      <div className="mt-4"><Body a={a} state={state} role={role} /></div>
    </article>
  );
}
/** One line until it's opened, for everything that can wait an hour. */
export function AlertRow({ a, state, role }: { a: Alert; state: State; role: Role }) {
  return (
    <details className="alert @container" data-level={a.level} id={a.id}>
      <summary className="row min-h-14 pl-5"><ChevronRight className="turn size-4 shrink-0 text-(--dim)" aria-hidden="true" /><span className="min-w-0 grow font-semibold leading-snug">{a.what}</span><span className="num dim shrink-0 text-[0.8125rem] max-sm:hidden">{due(a, state)}</span><Face who={state.taken[a.id] ?? a.owner} size={26} /><span className="sr-only">{people[a.owner].name} is responsible</span></summary>
      <div className="px-5 pb-5 pl-12 pt-1"><Body a={a} state={state} role={role} /></div>
    </details>
  );
}
