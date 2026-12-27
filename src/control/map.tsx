"use client";
import { RotateCcw, RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertRow } from "./alerts";
import { alertsFor, levelText, whenText, zoneStatus } from "./logic";
import { access, people, rooms, stamp, zoneIds, zones, type State, type Zone } from "./model";
import type { createSite, Level } from "./site-scene";
import { Face, Loading, NoAccess, PageHead, TaskPill, useSeat } from "./ui";

const levelsOf = (s: State) => Object.fromEntries(zoneIds.map((z) => [z, zoneStatus(s, z).level])) as Record<Zone, Level>;

/** The 3D model. If the browser can't draw it, the list of zones beside it does the same job. */
function Model({ s, picked, onPick }: { s: State; picked: Zone | null; onPick: (z: Zone) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), labels = useRef(new Map<Zone, HTMLElement>()), api = useRef<ReturnType<typeof createSite> | null>(null), pick = useRef(onPick), [failed, setFailed] = useState(false), [ready, setReady] = useState(false);
  const levels = levelsOf(s), key = JSON.stringify(levels);
  useEffect(() => { pick.current = onPick; });
  useEffect(() => {
    let gone = false;
    import("./site-scene").then(({ createSite }) => {
      if (gone || !canvas.current) return;
      try { api.current = createSite({ canvas: canvas.current, labels: labels.current, still: matchMedia("(prefers-reduced-motion: reduce)").matches, onPick: (z) => pick.current(z) }); setReady(true); }
      catch { setFailed(true); }
    }).catch(() => setFailed(true));
    return () => { gone = true; api.current?.dispose(); api.current = null; };
  }, []);
  useEffect(() => { if (ready) api.current?.set(JSON.parse(key), picked); }, [key, picked, ready]);
  if (failed) return <p className="dim grid h-full place-items-center p-8 text-center">This browser can&apos;t draw the 3D model. Every zone is in the list, with the same information.</p>;
  return (
    <div className="relative h-full overflow-hidden">
      <canvas ref={canvas} className="block size-full" aria-hidden="true" />
      {zoneIds.map((z) => (
        <button key={z} type="button" ref={(el) => { if (el) labels.current.set(z, el); else labels.current.delete(z); }} onClick={() => onPick(z)} aria-pressed={picked === z}
          className={`absolute left-0 top-0 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.75rem] font-semibold shadow-sm transition-colors ${picked === z ? "border-(--blue) bg-(--blue) text-white" : "border-(--line) bg-white/95 hover:border-(--ink)"} ${ready ? "" : "invisible"}`}>
          <span className="dot" data-tone={levels[z]} />{zones[z].name}<span className="sr-only">: {levelText[levels[z]]}</span>
        </button>
      ))}
      <p className="absolute bottom-3 left-3 flex items-center gap-1"><button type="button" className="btn line size-10 p-0!" onClick={() => api.current?.turn(-0.3)}><RotateCcw className="size-4" aria-hidden="true" /><span className="sr-only">Turn the model left</span></button><button type="button" className="btn line size-10 p-0!" onClick={() => api.current?.turn(0.3)}><RotateCw className="size-4" aria-hidden="true" /><span className="sr-only">Turn the model right</span></button><span className="dim ml-2 text-[0.75rem] max-sm:hidden">Drag to turn. Choose a zone to open it.</span></p>
    </div>
  );
}

function ZonePanel({ z, s }: { z: Zone; s: State }) {
  const { role } = useSeat(), st = zoneStatus(s, z), raised = alertsFor(s, role).filter((a) => a.zone === z && !(a.id in s.later)), here = s.vendors.filter((v) => v.zone === z), tasks = access(role, "team") === "edit";
  return (
    <div>
      <p className="flex items-center gap-2"><span className="pill" data-tone={st.level}>{levelText[st.level]}</span><span className="dim text-[0.8125rem]">{st.open.length} open {st.open.length === 1 ? "task" : "tasks"}{st.late ? `, ${st.late} late` : ""}</span></p>
      <h2 className="serif mt-3 text-[2rem]">{zones[z].name}</h2>
      <p className="dim mt-1">{zones[z].about}</p>
      {st.team.length > 0 && <><h3 className="label mt-6">Working here</h3><ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">{st.team.map((p) => <li key={p} className="flex items-center gap-2"><Face who={p} size={26} /><span className="text-[0.875rem] font-semibold">{people[p].name}</span></li>)}</ul></>}
      {raised.length > 0 && <><h3 className="label mt-6">Raised here</h3><div className="rows mt-2 overflow-hidden rounded-lg border border-(--line)">{raised.map((a) => <AlertRow key={a.id} a={a} state={s} role={role} />)}</div></>}
      <h3 className="label mt-6">Still to do</h3>
      {st.open.length ? <ul className="rows mt-2 rounded-lg border border-(--line)">{st.open.sort((a, b) => a.due - b.due).map((t) => <li key={t.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3.5 py-2.5"><span className="min-w-0 grow basis-48">{tasks ? <Link href={`/control-room/team?open=${t.id}`} className="link">{t.title}</Link> : t.title}<span className="dim block text-[0.8125rem]">{people[t.owner].name}, due {stamp(t.due)}</span></span><TaskPill t={t} now={s.now} /></li>)}</ul> : <p className="dim mt-2">Everything here is done.</p>}
      {st.due.length > 0 && <><h3 className="label mt-6">Arriving</h3><ul className="mt-2 grid gap-1.5">{st.due.map((d) => <li key={d.id} className="flex items-baseline gap-2"><span className="dot translate-y-[-1px]" data-tone={d.status === "unconfirmed" ? "watch" : undefined} /><span>{d.what}<span className="dim">, {stamp(d.due)}{d.status === "unconfirmed" ? ", not confirmed" : ""}</span></span></li>)}</ul></>}
      {st.next && <><h3 className="label mt-6">First session here</h3><p className="mt-2">{st.next.title}<span className="dim block text-[0.8125rem]">{whenText(st.next)}, {rooms[st.next.room!].name}, {st.next.expected.toLocaleString("en-GB")} expected</span></p></>}
      {here.length > 0 && <><h3 className="label mt-6">Notes from suppliers</h3><ul className="mt-2 grid gap-2.5">{here.map((v) => <li key={v.id} className="border-l-2 border-(--line) pl-3 text-[0.875rem]"><b className="font-semibold">{v.name}.</b> {v.setup}</li>)}</ul></>}
      {access(role, "whatif") && <p className="mt-6"><Link href={`/control-room/what-if?kind=zone&zone=${z}`} className="btn line">What if this zone can&apos;t be used?</Link></p>}
    </div>
  );
}

export function SiteMap() {
  const { ready, state: s, role } = useSeat(), [picked, setPicked] = useState<Zone | null>(null);
  if (!ready) return <Loading />;
  if (!access(role, "map")) return <NoAccess area="map" />;
  const levels = levelsOf(s), z = picked ?? "stage", n = zoneIds.filter((x) => levels[x] !== "clear").length;
  return (
    <>
      <PageHead title="Site map">{n ? `${n} of ${zoneIds.length} zones have something raised.` : "Every zone is on track."} A zone&apos;s colour is its status.</PageHead>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(21rem,1fr)]">
        <div className="grid content-start gap-4">
          <div className="panel h-[22rem] bg-[linear-gradient(180deg,#fbfaf7,#efebe1)]! sm:h-[29rem] xl:h-[31rem]"><Model s={s} picked={picked} onPick={setPicked} /></div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Zones">{zoneIds.map((x) => { const st = zoneStatus(s, x); return <li key={x}><button type="button" onClick={() => setPicked(x)} aria-pressed={z === x} className="panel w-full p-3 text-left hover:border-[#c9c4b8] aria-pressed:border-(--blue) aria-pressed:shadow-[0_0_0_1px_var(--blue)]"><span className="flex items-center gap-2 text-[0.875rem] font-semibold"><span className="dot" data-tone={st.level} />{zones[x].name}</span><span className="dim mt-0.5 block text-[0.8125rem]">{levelText[st.level]}</span></button></li>; })}</ul>
        </div>
        <section className="panel p-5 sm:p-6" aria-live="polite" aria-label={zones[z].name}><ZonePanel key={z} z={z} s={s} /></section>
      </div>
    </>
  );
}
