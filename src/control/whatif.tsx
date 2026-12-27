"use client";
import { CalendarClock, MicOff, PackageX, Plus, TentTree, UsersRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addTasks, vendor, whatIf, type Scenario } from "./logic";
import { access, event, minutes, people, short, stamp, zoneIds, zones, type State, type Zone } from "./model";
import { Loading, NoAccess, PageHead, Who, run, useSeat } from "./ui";

const kinds = [
  { kind: "late", name: "A delivery is late", icon: PackageX },
  { kind: "speaker", name: "A speaker can't come", icon: MicOff },
  { kind: "zone", name: "A zone can't be used", icon: TentTree },
  { kind: "surge", name: "More people register", icon: UsersRound },
  { kind: "behind", name: "A session overruns", icon: CalendarClock },
] as const;
type Kind = (typeof kinds)[number]["kind"];

const start = (s: State, kind: Kind, q?: URLSearchParams): Scenario => {
  const pending = s.deliveries.filter((d) => d.status !== "delivered");
  switch (kind) {
    case "late": return { kind, delivery: pending.find((d) => d.id === q?.get("delivery"))?.id ?? pending[0]?.id ?? s.deliveries[0].id, hours: 24 };
    case "speaker": return { kind, speaker: s.speakers.find((p) => p.id === q?.get("speaker"))?.id ?? s.speakers[0].id };
    case "zone": return { kind, zone: zoneIds.includes(q?.get("zone") as Zone) ? (q!.get("zone") as Zone) : "stage", day: 0 };
    case "surge": return { kind, percent: 10 };
    case "behind": return { kind, session: "s-open", minutes: 30 };
  }
};

function Controls({ sc, s, set }: { sc: Scenario; s: State; set: (x: Scenario) => void }) {
  const range = (id: string, label: string, value: number, min: number, max: number, step: number, unit: string, on: (n: number) => void) => <div><div className="flex items-baseline justify-between gap-3"><label className="name" htmlFor={id}>{label}</label><span className="num text-[0.875rem] font-medium">{value} {unit}</span></div><input id={id} type="range" className="w-full accent-(--blue)" min={min} max={max} step={step} value={value} onChange={(e) => on(Number(e.target.value))} /></div>;
  if (sc.kind === "late") return <><div><label className="name" htmlFor="w-d">Which delivery?</label><select id="w-d" className="field" value={sc.delivery} onChange={(e) => set({ ...sc, delivery: e.target.value })}>{s.deliveries.filter((d) => d.status !== "delivered").map((d) => <option key={d.id} value={d.id}>{short(d.what).replace(/^./, (c) => c.toUpperCase())}, {vendor(s, d.vendor).name} ({stamp(d.due)})</option>)}</select></div>{range("w-h", "How late?", sc.hours, 1, 36, 1, sc.hours === 1 ? "hour" : "hours", (hours) => set({ ...sc, hours }))}</>;
  if (sc.kind === "speaker") return <div><label className="name" htmlFor="w-s">Who?</label><select id="w-s" className="field" value={sc.speaker} onChange={(e) => set({ ...sc, speaker: e.target.value })}>{s.speakers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>;
  if (sc.kind === "zone") return <><div><label className="name" htmlFor="w-z">Which zone?</label><select id="w-z" className="field" value={sc.zone} onChange={(e) => set({ ...sc, zone: e.target.value as Zone })}>{zoneIds.map((z) => <option key={z} value={z}>{zones[z].name}</option>)}</select></div><div><label className="name" htmlFor="w-day">On which day?</label><select id="w-day" className="field" value={sc.day} onChange={(e) => set({ ...sc, day: Number(e.target.value) as 0 | 1 | 2 })}>{event.days.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></div></>;
  if (sc.kind === "surge") return range("w-p", "How many more?", sc.percent, 1, 30, 1, "%", (percent) => set({ ...sc, percent }));
  return <><div><label className="name" htmlFor="w-x">Which session?</label><select id="w-x" className="field" value={sc.session} onChange={(e) => set({ ...sc, session: e.target.value })}>{s.sessions.filter((x) => x.room && !x.cancelled).map((x) => <option key={x.id} value={x.id}>{event.days[x.day].split(" ")[0]} {minutes(x.start)}, {x.title}</option>)}</select></div>{range("w-m", "By how long?", sc.minutes, 5, 60, 5, "minutes", (m) => set({ ...sc, minutes: m }))}</>;
}

export function WhatIf() {
  const { ready, state: s, role } = useSeat(), [chosen, setChosen] = useState<Scenario | null>(null), asked = useRef(false);
  useEffect(() => { if (asked.current || !ready) return; asked.current = true; const q = new URLSearchParams(location.search), k = kinds.find((x) => x.kind === q.get("kind"))?.kind; if (k) queueMicrotask(() => setChosen(start(s, k, q))); }, [ready, s]);
  if (!ready) return <Loading />;
  if (!access(role, "whatif")) return <NoAccess area="whatif" />;
  const sc = chosen ?? start(s, "late"), r = whatIf(s, sc), fresh = r.steps.filter((d) => !s.tasks.some((t) => t.title === d.title && t.status !== "done"));
  const group = (title: string, body: React.ReactNode) => <section className="border-t border-(--line) px-5 py-5 sm:px-7"><h3 className="label">{title}</h3><div className="mt-3">{body}</div></section>;
  return (
    <>
      <PageHead title="What if?">Try a problem before it happens. Control Room follows what&apos;s already recorded, such as who owns what and what waits for what, and shows where the trouble would spread.</PageHead>
      <div className="grid items-start gap-6 xl:grid-cols-[21rem_minmax(0,1fr)]">
        <div className="panel p-4">
          <h2 className="head px-1">Suppose that</h2>
          <div className="mt-3 grid gap-1.5" role="group" aria-label="Kind of problem">{kinds.map((k) => <button key={k.kind} type="button" aria-pressed={sc.kind === k.kind} onClick={() => setChosen(start(s, k.kind))} className="flex min-h-11 items-center gap-3 rounded-lg border border-transparent px-3 text-left font-semibold hover:bg-(--soft) aria-pressed:border-(--ink) aria-pressed:bg-(--ink) aria-pressed:text-white"><k.icon className="size-4 shrink-0" aria-hidden="true" />{k.name}</button>)}</div>
          <div className="mt-4 grid gap-4 border-t border-(--line) px-1 pt-4"><Controls sc={sc} s={s} set={setChosen} /></div>
        </div>

        <article className="panel overflow-hidden" aria-live="polite">
          <div className="px-5 py-6 sm:px-7 sm:py-7">
            <p className="flex flex-wrap items-center gap-2"><span className="pill" data-tone={r.calm ? "clear" : "watch"}>{r.calm ? "You could absorb this" : "This would spread"}</span><span className="dim text-[0.8125rem]">{r.title}</span></p>
            <h2 className="serif mt-3 max-w-3xl text-[1.75rem] leading-[1.12] sm:text-[2.25rem]">{r.headline}</h2>
            {r.facts.length > 0 && <ul className="mt-4 grid max-w-3xl gap-1.5">{r.facts.map((f) => <li key={f} className="flex gap-2.5"><span className="dot mt-2" />{f}</li>)}</ul>}
          </div>
          {r.sessions.length > 0 && group(`Sessions (${r.sessions.length})`, <ul className="grid gap-3">{r.sessions.map((x, i) => { const sess = s.sessions.find((o) => o.id === x.id)!; return <li key={x.id + i} className="grid gap-x-6 gap-y-0.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">{access(role, "programme") ? <Link href={`/control-room/programme?open=${x.id}`} className="link self-start">{sess.title}</Link> : <b className="font-semibold">{sess.title}</b>}<span>{x.text}</span></li>; })}</ul>)}
          {r.tasks.length > 0 && group(`Tasks (${r.tasks.length})`, <ul className="grid gap-3">{r.tasks.map((x) => { const t = s.tasks.find((o) => o.id === x.id)!; return <li key={x.id} className="grid gap-x-6 gap-y-0.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"><Link href={`/control-room/team?open=${x.id}`} className="link self-start">{t.title}</Link><span>{x.text}</span></li>; })}</ul>)}
          {(r.people.length > 0 || r.vendors.length > 0 || r.zones.length > 0) && group("Who and where", <div className="grid gap-5 sm:grid-cols-2">
            {r.people.length > 0 && <div><p className="mb-2 text-[0.8125rem] font-semibold">People to tell first</p><ul className="grid gap-2.5">{r.people.map((p) => <li key={p}><Who who={p} /></li>)}</ul></div>}
            <div className="grid content-start gap-4">{r.vendors.length > 0 && <div><p className="mb-2 text-[0.8125rem] font-semibold">Suppliers</p><p className="flex flex-wrap gap-1.5">{r.vendors.map((v) => <span key={v} className="pill">{vendor(s, v).name}</span>)}</p></div>}{r.zones.length > 0 && <div><p className="mb-2 text-[0.8125rem] font-semibold">Zones</p><p className="flex flex-wrap gap-1.5">{r.zones.map((z) => <span key={z} className="pill">{zones[z].name}</span>)}</p></div>}</div>
          </div>)}
          {r.steps.length > 0 && group("First steps, if it happens", <>
            <ol className="rows rounded-lg border border-(--line)">{r.steps.map((d) => <li key={d.title} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3.5 py-2.5"><span className="min-w-0 grow basis-56 font-semibold">{d.title}</span><span className="dim text-[0.8125rem]">{people[d.owner].name}, by {stamp(d.due)}</span></li>)}</ol>
            {access(role, "team") === "edit" && <p className="mt-3 flex flex-wrap items-center gap-3"><button type="button" className="btn" disabled={!fresh.length} onClick={() => run((x) => addTasks(x, r.steps, role, r.title), `Added to the board. ${fresh.length > 1 ? "Their owners" : "The owner"} will see ${fresh.length > 1 ? "them" : "it"} on Team and tasks.`)}><Plus className="size-4" aria-hidden="true" />{fresh.length ? `Add ${fresh.length === 1 ? "this task" : `these ${fresh.length} tasks`} to the board` : "Already on the board"}</button><span className="dim text-[0.8125rem]">Nothing else changes. The record stays as it is.</span></p>}
          </>)}
          <p className="dim border-t border-(--line) bg-[#faf9f6] px-5 py-4 text-[0.8125rem] sm:px-7">This isn&apos;t a forecast. It reads the tasks, deliveries, rooms and people already in Control Room and follows the links between them. It can&apos;t know about anything that hasn&apos;t been recorded.</p>
        </article>
      </div>
    </>
  );
}
