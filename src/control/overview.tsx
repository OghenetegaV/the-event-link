"use client";
import { ArrowRight, Check, PackageCheck } from "lucide-react";
import Link from "next/link";
import { AlertCard, AlertRow } from "./alerts";
import { active, alertsFor, deadlines, setStatus, summary, tasksFor, waitingOn } from "./logic";
import { clock, dayOf, event, first, fromNow, minutes, money, people, rooms, seesMoney, stamp, type State } from "./model";
import { Loading, PageHead, TaskPill, count, run, useSeat, type Tone } from "./ui";

function Tile({ label, value, of, note, tone, href }: { label: string; value: string; of: string; note: string; tone?: Tone; href: string }) {
  return (
    <Link href={href} className="panel group block p-4 hover:border-[#c9c4b8] sm:p-5">
      <p className="label flex items-center justify-between">{label}<ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" /></p>
      <p className="mt-3 flex items-baseline gap-2"><span className="serif text-[2.5rem] leading-none">{value}</span><span className="dim text-[0.8125rem]">{of}</span></p>
      <p className="mt-3 flex items-center gap-2 text-[0.8125rem]">{tone && <span className="dot" data-tone={tone} />}<span className={tone ? "font-semibold" : "dim"}>{note}</span></p>
    </Link>
  );
}

/** A volunteer's whole Control Room: what's theirs to do, and where to be. */
function Mine({ s }: { s: State }) {
  const mine = tasksFor(s, "volunteer").sort((a, b) => a.due - b.due), next = s.sessions.filter((x) => !x.cancelled && x.day === 0 && x.room).slice(0, 4);
  return (
    <>
      <PageHead title="Hello, Ravi">You have {mine.filter((t) => t.status !== "done").length} things to do before the festival opens on Thursday.</PageHead>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-labelledby="mine"><h2 id="mine" className="head mb-3">Your tasks</h2>
          <ul className="panel rows">{mine.map((t) => { const wait = waitingOn(s, t); return (
            <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
              <div className="min-w-0 grow basis-64"><p className={`font-semibold ${t.status === "done" ? "dim line-through" : ""}`}>{t.title}</p><p className="dim mt-0.5 text-[0.8125rem]">Due {stamp(t.due)}{wait.length && t.status !== "done" ? `. Can't start until the team has finished ${wait.length} other ${wait.length > 1 ? "things" : "thing"}` : ""}</p></div>
              <TaskPill t={t} now={s.now} />
              {t.status === "todo" && <button type="button" className="btn line" onClick={() => run((x) => setStatus(x, t.id, "doing", "volunteer"), "Started. Priya can see it.")}>Start</button>}
              {t.status === "doing" && <button type="button" className="btn" onClick={() => run((x) => setStatus(x, t.id, "done", "volunteer"), "Done. Thank you.")}><Check className="size-4" aria-hidden="true" />Done</button>}
            </li>
          ); })}</ul>
        </section>
        <div className="grid content-start gap-6">
          <section className="panel p-5"><h2 className="head">Who to ask</h2><p className="mt-2">{people.priya.name}, registration lead, looks after the volunteers. Find her at the registration marquee by Gate 1.</p></section>
          <section className="panel p-5"><h2 className="head">Thursday, to help guests</h2><ul className="mt-3 grid gap-3">{next.map((x) => <li key={x.id} className="flex gap-3"><span className="num dim w-11 shrink-0 text-[0.8125rem]">{minutes(x.start)}</span><span className="leading-snug">{x.title}<span className="dim block text-[0.8125rem]">{rooms[x.room!].name}</span></span></li>)}</ul><Link href="/control-room/programme" className="link mt-4 inline-block">The whole programme</Link></section>
        </div>
      </div>
    </>
  );
}

export function Overview() {
  const { ready, state: s, role, me } = useSeat();
  if (!ready) return <Loading />;
  if (role === "volunteer") return <Mine s={s} />;
  const all = alertsFor(s, role), live = active(s, all), now = live.filter((a) => a.level === 1), today = live.filter((a) => a.level === 2), watch = live.filter((a) => a.level === 3), aside = all.filter((a) => a.id in s.later);
  const sum = summary(s), due = deadlines(s, role).slice(0, 8), pc = Math.round((sum.taken / sum.places) * 100);
  const line = now.length ? `${now.length} ${now.length > 1 ? "things need" : "thing needs"} a decision now${today.length ? `, and ${today.length} more can wait until later today` : ""}.` : today.length ? `Nothing is urgent. ${today.length} ${today.length > 1 ? "things" : "thing"} to deal with today.` : "Nothing needs you right now.";
  return (
    <>
      <PageHead title={`Good afternoon, ${first(me)}`}>{dayOf(s.now) === "Tue" ? "Tuesday 8 February" : stamp(s.now)}, {clock(s.now)}. {line}</PageHead>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Tile label="Registered" value={count(sum.taken)} of={`of ${count(sum.places)} places`} note={pc >= 94 ? `${pc}% full` : `${pc}% of places taken`} tone={pc >= 94 ? "watch" : undefined} href="/control-room/guests" />
        <Tile label="Tasks done" value={String(sum.done)} of={`of ${sum.tasks}`} note={sum.late ? `${sum.late} late${sum.blocked ? `, ${sum.blocked} blocked` : ""}` : "None late"} tone={sum.late ? "act" : "clear"} href="/control-room/team" />
        <Tile label="Deliveries on site" value={String(sum.arrived)} of={`of ${sum.deliveries}`} note={sum.unconfirmed ? `${sum.unconfirmed} not confirmed` : "All confirmed"} tone={sum.unconfirmed ? "watch" : "clear"} href="/control-room/vendors" />
        {seesMoney(role)
          ? <Tile label="Budget committed" value={`${Math.round((sum.committed / sum.plan) * 100)}%`} of={`of ${money(sum.plan)}`} note={`${money(sum.plan - sum.committed)} not yet committed`} href="/control-room/budget" />
          : <Tile label="Doors open" value={clock(event.doors)} of="Thursday" note={`${fromNow(event.doors, s.now).replace("in ", "")} from now`} href="/control-room/programme" />}
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid content-start gap-8">
          {now.length > 0 && <section aria-labelledby="now"><h2 id="now" className="head mb-3 flex items-center gap-2"><span className="dot" data-tone="act" />Needs a decision now</h2><div className="grid gap-3"><AlertCard a={now[0]} state={s} role={role} />{now.length > 1 && <div className="panel rows overflow-hidden">{now.slice(1).map((a) => <AlertRow key={a.id} a={a} state={s} role={role} />)}</div>}</div></section>}
          {today.length > 0 && <section aria-labelledby="today"><h2 id="today" className="head mb-3 flex items-center gap-2"><span className="dot" data-tone="watch" />Later today</h2><div className="panel rows overflow-hidden">{today.map((a) => <AlertRow key={a.id} a={a} state={s} role={role} />)}</div></section>}
          {!live.length && <section className="panel flex items-center gap-4 p-6"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--clear-bg) text-(--clear)"><PackageCheck className="size-5" aria-hidden="true" /></span><p><b className="block font-semibold">Nothing is waiting for you</b><span className="dim">Control Room only raises things that have a deadline and a consequence. When something does, it appears here first.</span></p></section>}
          {(watch.length > 0 || aside.length > 0) && <section aria-labelledby="quiet"><h2 id="quiet" className="head mb-3 flex items-center gap-2"><span className="dot" />Watching and set aside</h2><div className="panel rows overflow-hidden">{[...watch, ...aside].map((a) => <AlertRow key={a.id} a={a} state={s} role={role} />)}</div></section>}
        </div>

        <div className="grid content-start gap-6">
          <section className="panel" aria-labelledby="due"><h2 id="due" className="head px-5 pt-4">Due in the next 30 hours</h2>
            {due.length ? <ol className="mt-2 px-5 pb-4">{due.map((d) => (
              <li key={d.id} className="flex gap-3 border-t border-(--line) py-2.5 first:border-0"><span className={`num w-[4.4rem] shrink-0 text-[0.8125rem] ${d.late ? "font-semibold text-(--act)" : "dim"}`}>{d.late ? "Late" : stamp(d.at)}</span><span className="min-w-0 leading-snug"><Link href={d.kind === "task" ? `/control-room/team?open=${d.id}` : "/control-room/vendors"} className="hover:underline">{d.text}</Link><span className="dim block text-[0.8125rem]">{d.who}</span></span></li>
            ))}</ol> : <p className="dim px-5 pb-5 pt-2">Nothing due.</p>}
          </section>
          <section className="panel" aria-labelledby="log"><h2 id="log" className="head px-5 pt-4">Activity</h2>
            <ol className="mt-2 px-5 pb-4">{s.log.slice(0, 7).map((l, i) => <li key={i} className="border-t border-(--line) py-2.5 text-[0.875rem] leading-snug first:border-0"><span>{l.text}</span><span className="dim mt-0.5 block text-[0.8125rem]">{l.who}, {l.at >= 0 ? clock(l.at) : "yesterday"}</span></li>)}</ol>
          </section>
        </div>
      </div>
    </>
  );
}
