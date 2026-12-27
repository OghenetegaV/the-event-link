"use client";
import { ArrowRight, BarChart3, ScanLine, ShieldCheck, WifiOff } from "lucide-react";
import Link from "next/link";
import { reviews, summary } from "./logic";
import { clockText, event, zones, type DoorId } from "./model";
import { setDevice, useDemo, useReady } from "./store";
import { TopBar } from "./ui";

/** Where the team starts their shift: pick a door, or open the screen for your job. */
export function Home() {
  const ready = useReady(), s = useDemo(), sum = ready ? summary(s) : null, open = ready ? reviews(s).filter((r) => !r.done).length : 0;
  return (
    <>
      <TopBar />
      <main id="main" tabIndex={-1} className="page grow py-8 sm:py-12">
        <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div><p className="label">{event.date} / {event.venue}, Lagos</p><h1 className="shout mt-4 text-[clamp(3.2rem,10vw,7.5rem)]">{event.name}</h1></div>
          <dl className="card grid grid-cols-3 divide-x divide-(--line)">
            <div className="p-5"><dt className="label">Time</dt><dd className="figure mono mt-2 text-4xl sm:text-5xl">{ready ? clockText(s.clock) : "19:06"}</dd></div>
            <div className="p-5"><dt className="label">In the building</dt><dd className="figure mt-2 text-4xl sm:text-5xl">{sum ? sum.here.toLocaleString("en-GB") : "–"}</dd></div>
            <div className="p-5"><dt className="label">Invited</dt><dd className="figure mt-2 text-4xl sm:text-5xl">{sum ? sum.invited.toLocaleString("en-GB") : "–"}</dd></div>
          </dl>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <section className="card p-6 sm:p-8" aria-labelledby="h-door">
            <ScanLine className="size-8" aria-hidden="true" />
            <h2 id="h-door" className="mt-4 text-3xl">Door team</h2>
            <p className="mt-2 max-w-md dim">Choose the door you&apos;re working. You can move this device to another door at any time.</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">{(sum?.doors ?? []).map((d) => (
              <li key={d.id}><Link href="/entrypoint/door" onClick={() => setDevice({ door: d.id as DoorId })} className="group flex min-h-16 items-center justify-between gap-3 rounded-xl border-2 border-(--line) px-4 py-3 hover:border-(--ink)">
                <span><b className="block leading-tight">{d.name}</b><span className="state mt-0.5" data-s={!d.open ? "idle" : d.offline ? "warn" : "good"}>{!d.open ? `Opens ${clockText(zones[d.zone].opens)}` : d.offline ? <><WifiOff className="size-4" aria-hidden="true" />No signal</> : `${d.count.toLocaleString("en-GB")} let in`}</span></span>
                <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link></li>))}</ul>
          </section>
          <div className="grid gap-4">
            <Link href="/entrypoint/supervisor" className="card group flex flex-col p-6 hover:border-(--ink) sm:p-8"><ShieldCheck className="size-8" aria-hidden="true" /><h2 className="mt-4 text-3xl">Supervisor</h2><p className="mt-2 dim">Repeat passes, walk-ins and corrections. Needs a PIN.</p><p className="mt-auto flex items-center gap-2 pt-5 font-semibold">{open ? `${open} waiting for a decision` : "Nothing waiting"}<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" /></p></Link>
            <Link href="/entrypoint/live" className="group flex flex-col rounded-2xl bg-[#09121f] p-6 text-white sm:p-8"><BarChart3 className="size-8 text-(--lime)" aria-hidden="true" /><h2 className="mt-4 text-3xl">Operations</h2><p className="mt-2 text-white/75">Arrivals as they happen, door by door.</p><p className="mt-auto flex items-center gap-2 pt-5 font-semibold">Open the live screen<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" /></p></Link>
          </div>
        </div>
        <p className="mt-10 text-sm dim">EntryPoint for {event.host}. Trouble on the night: {event.help}. Independent concept project, created by The Event Link.</p>
      </main>
    </>
  );
}
