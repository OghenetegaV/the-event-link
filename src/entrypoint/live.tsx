"use client";
import { ArrowRight, Check, Clock3, TriangleAlert, WifiOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { END, outage, reviews, summary, waiting } from "./logic";
import { clockText, doors, event, zones } from "./model";
import { useDemo, useReady } from "./store";
import { Mark } from "./ui";

const n = (x: number) => x.toLocaleString("en-GB");

/** Arrivals in five-minute steps. One series, so one colour and no legend. */
function Arrivals({ trend, clock }: { trend: number[]; clock: number }) {
  const [tip, setTip] = useState<number | null>(null);
  const W = 600, H = 250, pad = { l: 34, r: 8, t: 14, b: 26 }, now = Math.floor(clock / 5), top = Math.max(60, Math.ceil(Math.max(...trend) / 20) * 20);
  const bw = (W - pad.l - pad.r) / trend.length, y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / top), base = H - pad.b;
  const range = (i: number) => `${clockText(i * 5)} to ${clockText(i * 5 + 5)}`;
  return (
    <figure>
      <div className="overflow-x-auto"><div className="relative min-w-[30rem]">
        <svg viewBox={`0 0 ${W} ${H}`} className="plot block w-full" role="img" aria-label={`Guests let in at the main entrance every five minutes since doors opened. The busiest five minutes so far had ${Math.max(...trend)} arrivals.`} onMouseLeave={() => setTip(null)}>
          {[0, top / 2, top].map((v) => <g key={v}><line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth="1" /><text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--dim)" className="mono">{v}</text></g>)}
          {trend.map((v, i) => i % 6 === 0 && <text key={i} x={pad.l + i * bw} y={H - 7} fontSize="11" fill="var(--dim)" className="mono">{clockText(i * 5)}</text>)}
          <line x1={pad.l + 24 * bw} x2={pad.l + 24 * bw} y1={pad.t} y2={base} stroke="var(--dim)" strokeDasharray="3 4" /><text x={pad.l + 24 * bw + 6} y={pad.t + 10} fontSize="11" fill="var(--dim)">Ceremony starts</text>
          {trend.map((v, i) => i <= now && <g key={i}><rect className="hit" x={pad.l + i * bw} y={pad.t} width={bw} height={base - pad.t} fill="transparent" onMouseEnter={() => setTip(i)} /><rect className="col" x={pad.l + i * bw + 1} width={Math.max(1, bw - 2)} y={Math.min(y(v), base - (v ? 2 : 0))} height={Math.max(v ? 2 : 0, base - y(v))} rx="3" pointerEvents="none" opacity={i === now ? 0.55 : 1} /></g>)}
        </svg>
        {tip !== null && <p className="tip" style={{ left: `${((pad.l + (tip + 0.5) * bw) / W) * 100}%`, top: `${(y(trend[tip]) / H) * 100 - 3}%` }}>{range(tip)}: {trend[tip]} let in{tip === now && " so far"}</p>}
      </div></div>
      <details className="mt-3"><summary className="link inline-flex min-h-11 items-center text-sm">Show these numbers as a table</summary>
        <table className="mt-2 w-full max-w-md text-sm"><caption className="sr-only">Guests let in at the main entrance, in five-minute steps</caption><thead><tr className="text-left dim"><th scope="col" className="py-1 font-medium">Time</th><th scope="col" className="py-1 text-right font-medium">Let in</th></tr></thead><tbody>{trend.map((v, i) => i <= now && <tr key={i} className="border-t border-(--line)"><th scope="row" className="mono py-1 text-left font-normal">{range(i)}</th><td className="mono py-1 text-right">{v}</td></tr>)}</tbody></table>
      </details>
    </figure>
  );
}

const Meter = ({ value, of, label }: { value: number; of: number; label: string }) => <div className="meter" role="img" aria-label={label}><i style={{ width: `${Math.min(100, (value / Math.max(1, of)) * 100)}%` }} /></div>;

export function Live() {
  const ready = useReady(), state = useDemo();
  const s = ready ? state : null, sum = s ? summary(s) : null;
  const open = s ? reviews(s).filter((r) => !r.done) : [], dark = sum?.doors.filter((d) => d.offline && d.open) ?? [];
  return (
    <div className="ep night flex grow flex-col">
      <header className="border-b border-(--line)">
        <div className="page flex flex-wrap items-center gap-x-6 gap-y-2 py-3.5">
          <Link href="/entrypoint" className="flex items-center gap-2.5"><Mark /><span className="text-lg font-bold tracking-tight">EntryPoint</span></Link>
          <p className="label max-md:hidden">Operations / {event.name} / {event.venue}</p>
          <nav aria-label="Screens" className="ml-auto flex items-center gap-1 text-[0.9375rem] font-semibold"><Link href="/entrypoint/door" className="inline-flex min-h-11 items-center rounded-lg px-3 text-(--dim) hover:text-(--ink)">Door</Link><Link href="/entrypoint/supervisor" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-(--dim) hover:text-(--ink)">Supervisor{open.length > 0 && <span className="grid min-w-5.5 place-items-center rounded-full bg-(--wait) px-1.5 text-xs font-bold text-black"><span className="sr-only">waiting: </span>{open.length}</span>}</Link><span aria-current="page" className="inline-flex min-h-11 items-center rounded-lg bg-white/10 px-3">Operations</span></nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="page grow py-7 sm:py-10">
        {!s || !sum ? <p className="dim">Loading tonight&apos;s numbers…</p> : <>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div><p className="label">{event.date} / doors {event.doors}</p><h1 className="mt-2 text-3xl sm:text-4xl">Arrivals, live</h1></div>
            <p className="flex items-center gap-3"><span className="state" data-s={s.clock >= END ? "idle" : "good"}><span className="dot" />{s.clock >= END ? "Arrivals have finished" : "Live"}</span><time className="figure mono text-4xl">{clockText(s.clock)}</time></p>
          </div>
          {dark.map((d) => <p key={d.id} role="status" className="mt-6 flex gap-3 rounded-2xl bg-(--wait) p-4 font-semibold leading-snug text-black"><WifiOff className="mt-0.5 size-5 shrink-0" aria-hidden="true" /><span>{d.name} has had no signal since {clockText(d.since ?? s.clock)}. It&apos;s still letting guests in, but those scans aren&apos;t in these numbers until it reconnects.</span></p>)}

          <section aria-label="Headline numbers" className="mt-7 grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div className="card p-6 sm:p-7"><p className="label">In the building</p><p className="mt-3 flex items-baseline gap-3"><span className="figure text-[clamp(4rem,9vw,6.5rem)] text-(--lime)">{n(sum.here)}</span><span className="text-lg dim">of {n(sum.invited)} invited</span></p><div className="mt-5"><Meter value={sum.here} of={sum.invited} label={`${Math.round((sum.here / sum.invited) * 100)} percent of invited guests have arrived`} /></div><p className="mt-2 text-sm dim">{Math.round((sum.here / sum.invited) * 100)}% have arrived</p></div>
            <div className="card flex flex-col p-6"><p className="label">Still expected</p><p className="figure mt-3 text-6xl">{n(sum.expected)}</p><p className="mt-auto pt-4 text-sm dim">{sum.off} {sum.off === 1 ? "pass is" : "passes are"} cancelled or blocked</p></div>
            <div className="card flex flex-col p-6"><p className="label">Arriving now</p><p className="figure mt-3 text-6xl">{sum.perMinute.toFixed(0)}<span className="ml-2 text-lg font-medium tracking-normal dim">a minute</span></p><p className="mt-auto pt-4 text-sm dim">Average over the last five minutes</p></div>
            <Link href="/entrypoint/supervisor" className="card group flex flex-col p-6 hover:border-(--ink)"><p className="label">Waiting for a supervisor</p><p className="figure mt-3 text-6xl">{open.length}</p><p className="mt-auto flex items-center gap-2 pt-4 text-sm font-semibold">{open.length ? "Open the queue" : "Nothing waiting"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></p></Link>
          </section>

          <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
            <section className="card min-w-0 p-6 sm:p-7" aria-labelledby="lv-trend"><h2 id="lv-trend" className="text-xl">Arrivals at the main entrance</h2><p className="mt-1 text-sm dim">Guests let in every five minutes</p><div className="mt-5"><Arrivals trend={sum.trend} clock={s.clock} /></div></section>
            <section className="card p-6 sm:p-7" aria-labelledby="lv-who"><h2 id="lv-who" className="text-xl">Who&apos;s here</h2><p className="mt-1 text-sm dim">Arrived, out of those invited</p>
              <ul className="mt-5 grid gap-4">{sum.categories.map((c) => <li key={c.id}><p className="flex items-baseline justify-between gap-3"><span className="font-semibold">{c.name === "VIP" ? "VIPs" : c.name === "Media" ? "Media" : `${c.name}s`}</span><span className="mono text-sm"><b className="text-base">{n(c.here)}</b> <span className="dim">/ {n(c.of)}</span></span></p><div className="mt-1.5"><Meter value={c.here} of={c.of} label={`${c.here} of ${c.of} ${c.name} passes have arrived`} /></div></li>)}</ul>
            </section>
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
            <section className="card min-w-0 overflow-hidden" aria-labelledby="lv-doors"><div className="p-6 pb-3 sm:p-7 sm:pb-3"><h2 id="lv-doors" className="text-xl">Doors and devices</h2></div>
              <div className="overflow-x-auto"><table className="w-full min-w-[34rem] text-left"><thead><tr className="label"><th scope="col" className="px-6 py-2 font-medium sm:px-7">Door</th><th scope="col" className="px-3 py-2 font-medium">Device</th><th scope="col" className="px-3 py-2 text-right font-medium">Let in</th><th scope="col" className="px-6 py-2 text-right font-medium sm:px-7">Last 5 min</th></tr></thead>
                <tbody>{sum.doors.map((d) => <tr key={d.id} className="border-t border-(--line)"><th scope="row" className="px-6 py-3.5 font-semibold sm:px-7">{d.name}</th>
                  <td className="px-3 py-3.5">{!d.open ? <span className="state" data-s="idle"><Clock3 className="size-4" aria-hidden="true" />Opens {clockText(zones[d.zone].opens)}</span> : d.offline ? <span className="state" data-s="warn"><WifiOff className="size-4" aria-hidden="true" />No signal since {clockText(d.since ?? s.clock)}{d.id !== outage.door && `, ${waiting(s, d.id)} saved`}</span> : <span className="state" data-s="good"><Check className="size-4" strokeWidth={3} aria-hidden="true" />Connected</span>}</td>
                  <td className="mono px-3 py-3.5 text-right text-lg font-semibold">{n(d.count)}</td><td className="mono px-6 py-3.5 text-right dim sm:px-7">{d.open && !d.offline ? d.recent : "–"}</td></tr>)}</tbody></table></div>
            </section>
            <div className="grid gap-3">
              <section className="card p-6 sm:p-7" aria-labelledby="lv-zones"><h2 id="lv-zones" className="text-xl">Inside each area</h2>
                <ul className="mt-4 grid gap-4">{(["vip", "hall", "after"] as const).map((z) => { const room = zones[z].room, shut = s.clock < zones[z].opens; return <li key={z}><p className="flex items-baseline justify-between gap-3"><span className="font-semibold">{zones[z].name}</span><span className="mono text-sm">{shut ? <span className="dim">Opens {clockText(zones[z].opens)}</span> : <><b className="text-base">{n(sum.zones[z])}</b>{room && <span className="dim"> / room for {room}</span>}</>}</span></p>{room && !shut && <div className="mt-1.5"><Meter value={sum.zones[z]} of={room} label={`${sum.zones[z]} people in a room for ${room}`} /></div>}</li>; })}</ul>
              </section>
              <section className="card p-6 sm:p-7" aria-labelledby="lv-wait"><h2 id="lv-wait" className="text-xl">Waiting for a supervisor</h2>
                {open.length ? <ul className="mt-3 grid gap-3">{open.map((r) => <li key={r.id} className="flex gap-3"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-(--wait)" aria-hidden="true" /><span className="leading-snug">{r.detail}<span className="mt-0.5 block text-sm dim">{doors[r.door].name} · {clockText(r.at)}</span></span></li>)}</ul> : <p className="mt-2 dim">Nothing. Every request has been dealt with.</p>}
              </section>
            </div>
          </div>
          <p className="mt-6 max-w-3xl text-sm dim">These numbers count what the doors have reported. A door with no signal keeps working and reports when it reconnects, so its guests appear a little late, never twice.</p>
        </>}
      </main>
    </div>
  );
}
