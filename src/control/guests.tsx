"use client";
import { Lock, ScanLine } from "lucide-react";
import { useState } from "react";
import { needs, registered } from "./data";
import { act } from "./logic";
import { access, seesGuests, type State } from "./model";
import { Loading, Meter, NoAccess, PageHead, count, run, useSeat } from "./ui";

/** Registrations day by day. One series, so one colour, with the latest figure written on the line. */
function Trend({ places }: { places: number }) {
  const [at, setAt] = useState<number | null>(null), W = 460, H = 270, L = 42, R = 62, T = 16, B = 30, lo = 3200, hi = 4500;
  const x = (i: number) => L + (i / (registered.length - 1)) * (W - L - R), y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B), day = (i: number) => { const d = 26 + i; return d > 31 ? `${d - 31} Feb` : `${d} Jan`; };
  const path = registered.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" "), last = registered.length - 1, i = at ?? last;
  return (
    <figure>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`Registrations rose from ${count(registered[0])} to ${count(registered[last])} over two weeks. There are ${count(places)} places.`}
          onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - b.left) / b.width) * W; setAt(Math.max(0, Math.min(last, Math.round(((px - L) / (W - L - R)) * last)))); }} onPointerLeave={() => setAt(null)}>
          {[3500, 4000, 4500].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#e3dfd5" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#5d615a" className="num">{count(v)}</text></g>)}
          <line x1={L} x2={W - R} y1={y(places)} y2={y(places)} stroke="#b3261e" strokeDasharray="4 4" /><text x={W - R + 6} y={y(places) + 4} fontSize="11" fill="#b3261e" fontWeight="600">All places</text>
          <path d={`${path} L${x(last)} ${H - B} L${x(0)} ${H - B} Z`} fill="#16181b" opacity="0.06" />
          <path d={path} fill="none" stroke="#16181b" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {[0, 4, 8, last].map((n) => <text key={n} x={x(n)} y={H - 9} textAnchor="middle" fontSize="11" fill="#5d615a">{n === last ? "Today" : day(n)}</text>)}
          <line x1={x(i)} x2={x(i)} y1={T} y2={H - B} stroke="#16181b" strokeOpacity={at === null ? 0 : 0.25} />
          <circle cx={x(i)} cy={y(registered[i])} r="5" fill="#16181b" stroke="#fff" strokeWidth="2" />
          <text x={x(i) + (i > last - 2 ? 10 : 0)} y={y(registered[i]) + (i > last - 2 ? 4 : -12)} textAnchor={i > last - 2 ? "start" : "middle"} fontSize="12" fontWeight="700" fill="#16181b" className="num">{count(registered[i])}</text>
        </svg>
        <p className="sr-only" aria-live="polite">{at !== null ? `${at === last ? "Today" : day(at)}: ${count(registered[at])} registered` : ""}</p>
      </div>
      <details className="mt-2"><summary className="link inline-block text-[0.8125rem]">Show these numbers as a table</summary><table className="mt-2 text-[0.875rem]"><thead><tr><th>Day</th><th className="n">Registered</th><th className="n">New that day</th></tr></thead><tbody>{registered.map((v, n) => <tr key={n}><td>{n === last ? "Today, so far" : day(n)}</td><td className="n num">{count(v)}</td><td className="n num">{n ? `+${v - registered[n - 1]}` : ""}</td></tr>)}</tbody></table></details>
    </figure>
  );
}

function Kit({ s, edit }: { s: State; edit: boolean }) {
  const { role } = useSeat(), ready = s.devices.filter((d) => d.state === "ready").length;
  return (
    <section className="panel p-5" aria-labelledby="devices" id="devices"><h2 id="devices" className="head flex items-center gap-2"><ScanLine className="size-4" aria-hidden="true" />Check-in scanners</h2>
      <p className="dim mt-1 text-[0.875rem]">{ready} of 12 ready for Thursday&apos;s 09:00 doors.</p>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">{s.devices.map((d) => (
        <li key={d.id} className="rounded-lg border border-(--line) p-2.5"><p className="flex items-center gap-2 text-[0.875rem] font-semibold"><span className="dot" data-tone={d.state === "ready" ? "clear" : d.state === "failed" ? "act" : undefined} />{d.name}</p><p className={`text-[0.8125rem] ${d.state === "failed" ? "font-semibold text-(--act)" : "dim"}`}>{d.state === "ready" ? "Tested, ready" : d.state === "failed" ? "Failed its test" : "Spare, charged"}</p>
          {d.state === "failed" && edit && <button type="button" className="btn mt-2 w-full" onClick={() => run((x) => act(x, { kind: "swap", device: d.id }, role), "Swapped. All 12 are ready.")}>Swap in the spare</button>}</li>
      ))}</ul>
    </section>
  );
}

export function Guests() {
  const { ready, state: s, role } = useSeat();
  if (!ready) return <Loading />;
  const acc = access(role, "guests");
  if (!acc) return <NoAccess area="guests" />;
  const edit = acc === "edit", places = s.categories.reduce((n, c) => n + c.places, 0), taken = s.categories.reduce((n, c) => n + c.taken, 0), names = seesGuests(role), most = Math.max(...needs.totals.map(([, n]) => n));
  return (
    <>
      <PageHead title="Guests">{count(taken)} people are registered for {count(places)} places.{edit ? "" : " You see totals only. Names and personal needs stay with the registration team."}</PageHead>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="panel" aria-labelledby="groups"><h2 id="groups" className="head px-5 pt-4">Places by group</h2>
          <ul className="rows mt-2">{s.categories.map((c) => { const pc = c.taken / c.places, left = c.places - c.taken; return (
            <li key={c.id} className="px-5 py-3.5">
              <p className="flex flex-wrap items-baseline gap-x-3"><b className="font-semibold">{c.name}</b>{c.waitlist && <span className="pill">Waiting list open</span>}<span className="num ml-auto">{count(c.taken)} <span className="dim">of {count(c.places)}</span></span></p>
              <div className="mt-2"><Meter value={c.taken} of={c.places} tone={pc >= 0.95 ? "watch" : undefined} label={`${Math.round(pc * 100)}% of places taken`} /></div>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem]"><span className={pc >= 0.95 ? "font-semibold text-(--watch)" : "dim"}>{count(left)} places left</span>
                {edit && pc >= 0.9 && !c.waitlist && <button type="button" className="btn line ml-auto" onClick={() => run((x) => act(x, { kind: "waitlist", category: c.id }, role), "Waiting list opened.")}>Open a waiting list</button>}</p>
            </li>
          ); })}</ul>
        </section>
        <section className="panel p-5" aria-labelledby="trend"><h2 id="trend" className="head">Registrations, last two weeks</h2><p className="dim mb-3 mt-1 text-[0.875rem]">Everyone registered at the end of each day.</p><Trend places={places} /></section>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="panel p-5" aria-labelledby="needs"><h2 id="needs" className="head">What guests have asked for</h2>
          <ul className="mt-4 grid gap-3">{needs.totals.map(([name, n]) => <li key={name} className="grid grid-cols-[minmax(0,11rem)_1fr_3rem] items-center gap-3 text-[0.875rem]"><span>{name}</span><Meter value={n} of={most} label={`${n} guests`} /><span className="num text-right">{n}</span></li>)}</ul>
          <h3 className="label mt-6">Individual arrangements</h3>
          {names ? <ul className="rows mt-2 rounded-lg border border-(--line)">{needs.named.map((g) => <li key={g.name} className="px-3.5 py-2.5"><b className="font-semibold">{g.name}</b><span className="dim">, {g.group}</span><span className="block text-[0.875rem]">{g.need}</span></li>)}</ul>
            : <p className="mt-2 flex gap-2.5 rounded-lg bg-(--soft) p-3.5 text-[0.875rem]"><Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{needs.named.length} guests have individual arrangements. Their names and details are kept with the registration lead and the event director.</p>}
        </section>
        <Kit s={s} edit={edit} />
      </div>
    </>
  );
}
