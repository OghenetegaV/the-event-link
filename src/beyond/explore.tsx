"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, List, Power, RotateCcw, RotateCw, X } from "lucide-react";
import { exhibits, partners, sessions, speakers, tables } from "./data";
import { exhibit, exhibitor, see, seatsLeft, shown, when } from "./logic";
import { clock, day, spaceIds, spaces, span, type Exhibit, type Space } from "./model";
import { Rooms } from "./home";
import { Stage, type Label } from "./stage";
import { update, useDemo, useReady } from "./store";
import { Keep, SpaceMark, Status } from "./ui";
import type { View, World } from "./world";

const roomOf = (v: View): Space | null => (v.kind === "space" ? v.space : v.kind === "exhibit" ? exhibit(v.id)?.space ?? null : null);
const href = (v: View) => (v.kind === "plan" ? "/beyond/explore" : v.kind === "space" ? `/beyond/explore?space=${v.space}` : `/beyond/explore?exhibit=${v.id}`);
/** What stands in each room, in the order it stands there. */
function things(space: Space): { key: string; name: string }[] {
  if (space === "theatre") return [{ key: "link:programme", name: "What's on" }];
  if (space === "pavilion") return partners.map((p) => ({ key: `partner:${p.id}`, name: p.name }));
  if (space === "lounge") return tables.map((t) => ({ key: `table:${t.id}`, name: t.topic }));
  return exhibits.filter((x) => x.space === space).map((x) => ({ key: `exhibit:${x.id}`, name: x.title }));
}
function useWide() {
  const [wide, setWide] = useState(true);
  useEffect(() => { const m = matchMedia("(min-width: 900px)"), on = () => setWide(m.matches); on(); m.addEventListener("change", on); return () => m.removeEventListener("change", on); }, []);
  return wide;
}

type Acts = { tint: (id: string, i: number, colour: string) => void; turn: (by: number) => void; power: (id: string, on: boolean) => void; step: (by: number) => void };
function Piece({ x, f, on, at, of, act }: { x: Exhibit; f: number; on: boolean; at: number; of: number; act: Acts }) {
  const s = useDemo(), e = shown(s, x), m = exhibitor(x.exhibitor);
  return (
                <>
                  <h2 className="display mt-3 text-[clamp(2rem,5vw,2.9rem)]">{x.title}</h2>
                  <p className="mt-2 font-semibold">{x.kind} · {m.name}, {m.city}</p>
                  <p className="mt-3">{e.summary}</p>
                  {x.finishes && <fieldset className="mt-5"><legend className="mono">Finish: {x.finishes[f].name}</legend><div className="mt-2.5 flex flex-wrap gap-2.5">{x.finishes.map((c, i) => <button key={c.name} type="button" className="swatch" aria-pressed={i === f} aria-label={c.name} onClick={() => act.tint(x.id, i, c.colour)}><i style={{ background: c.colour }} /></button>)}</div></fieldset>}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="button" className="btn small line px-0! w-[2.375rem]" onClick={() => act.turn(-0.7)} aria-label="Turn it to the left"><RotateCcw className="size-4" aria-hidden="true" /></button>
                    <button type="button" className="btn small line px-0! w-[2.375rem]" onClick={() => act.turn(0.7)} aria-label="Turn it to the right"><RotateCw className="size-4" aria-hidden="true" /></button>
                    {x.switch && <button type="button" className="btn small line" aria-pressed={on} onClick={() => act.power(x.id, !on)}><Power className="size-4" aria-hidden="true" />{x.switch}: {on ? "on" : "off"}</button>}
                  </div>
                  <p className="mono muted mt-2.5">Or drag the object to turn it</p>
                  <div className="rule mt-5 flex flex-wrap gap-2 pt-5"><Link className="btn small" href={`/beyond/exhibits/${x.id}`}>Full details<ArrowRight className="size-4" aria-hidden="true" /></Link><Keep id={x.id} title={x.title} className="btn small line" /></div>
                  {of > 1 && <div className="mt-5 flex items-center justify-between gap-3"><button type="button" className="link font-semibold" onClick={() => act.step(-1)}>Previous</button><span className="mono muted">{at + 1} of {of}</span><button type="button" className="link font-semibold" onClick={() => act.step(1)}>Next</button></div>}
                </>
  );
}

export function Explore() {
  const s = useDemo(), ready = useReady(), tz = ready ? undefined : "UTC", wide = useWide();
  const [view, setView] = useState<View>({ kind: "plan" }), [extra, setExtra] = useState<string | null>(null), [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [finish, setFinish] = useState<Record<string, number>>({}), [lit, setLit] = useState<Record<string, boolean>>({ moon: true });
  const world = useRef<World | null>(null), panel = useRef<HTMLDivElement>(null);

  const go = useCallback((v: View, focus = false) => {
    setView(v); setExtra(null); history.replaceState(null, "", href(v));
    if (v.kind === "exhibit") { update((st) => see(st, v.id)); if (focus) requestAnimationFrame(() => panel.current?.focus()); }
  }, []);
  const pick = useCallback((key: string, focus = false) => {
    const [kind, id] = key.split(":");
    if (kind === "space" && id in spaces) go({ kind: "space", space: id as Space });
    else if (kind === "exhibit" && exhibit(id)) go({ kind: "exhibit", id }, focus);
    else { setExtra(key); if (focus) requestAnimationFrame(() => panel.current?.focus()); }
  }, [go]);
  useEffect(() => { const q = new URLSearchParams(location.search), e = q.get("exhibit"), sp = q.get("space"); queueMicrotask(() => { if (e && exhibit(e)) { setView({ kind: "exhibit", id: e }); update((st) => see(st, e)); } else if (sp && sp in spaces) setView({ kind: "space", space: sp as Space }); }); }, []);
  const room = roomOf(view), back = useCallback(() => { if (extra) setExtra(null); else if (view.kind === "exhibit" && room) go({ kind: "space", space: room }); else if (view.kind === "space") go({ kind: "plan" }); }, [extra, view, room, go]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === "Escape") back(); }; document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key); }, [back]);

  const x = view.kind === "exhibit" ? exhibit(view.id) : undefined, list = room ? things(room) : [], at = x ? list.findIndex((t) => t.key === `exhibit:${x.id}`) : -1;
  const step = (by: number) => { const n = list[(at + by + list.length) % list.length]; if (n) pick(n.key, true); };
  const turnRoom = (by: number) => { if (!room) return; go({ kind: "space", space: spaceIds[(spaceIds.indexOf(room) + by + 6) % 6] }); };
  const open = !!x || !!extra;
  const tint = (id: string, i: number, colour: string) => { setFinish((p) => ({ ...p, [id]: i })); world.current?.tint(id, colour); };
  const turn = (by: number) => world.current?.turn(by);
  const power = (id: string, on: boolean) => { setLit((p) => ({ ...p, [id]: on })); world.current?.power(id, on); };

  const labels: Label[] = [
    ...spaceIds.map((id) => ({ key: `space:${id}`, node: <button type="button" tabIndex={-1} className="tag room" onClick={() => pick(`space:${id}`)}><i className="dot" style={{ background: spaces[id].colour }} aria-hidden="true" />{spaces[id].short}</button> })),
    ...exhibits.map((e) => ({ key: `exhibit:${e.id}`, node: <button type="button" tabIndex={-1} className="tag" onClick={() => pick(`exhibit:${e.id}`)}>{e.title}</button> })),
    ...partners.map((p) => ({ key: `partner:${p.id}`, node: <button type="button" tabIndex={-1} className="tag" onClick={() => pick(`partner:${p.id}`)}>{p.name}</button> })),
    ...tables.map((t) => ({ key: `table:${t.id}`, node: <button type="button" tabIndex={-1} className="tag" onClick={() => pick(`table:${t.id}`)}>{seatsLeft(s, t.id) ? `${seatsLeft(s, t.id)} seats left` : "Full"}</button> })),
    { key: "link:programme", node: <button type="button" tabIndex={-1} className="tag" onClick={() => pick("link:programme")}>What&apos;s on</button> },
  ];

  const failed = (
    <div className="wrap py-14">
      <p className="mono muted">3D isn&apos;t available here</p>
      <h2 className="display mt-3 max-w-[18ch] text-[clamp(2rem,6vw,4.5rem)]">The rooms won&apos;t draw on this device, but nothing is missing.</h2>
      <p className="lede mt-5 max-w-[40rem]">Every work, every maker and every session is in the list view. Choose a room to start.</p>
      <div className="mt-8 max-w-[60rem] bg-(--white)"><Rooms /></div>
      <p className="mt-6"><Link className="btn" href="/beyond/exhibits">See every exhibit</Link></p>
    </div>
  );

  return (
    <section className="relative" aria-labelledby="explore-h">
      <h1 id="explore-h" className="sr-only">Explore the exhibition</h1>
      <Stage name="The exhibition in 3D. Every room and exhibit shown here can also be reached with the buttons around it." view={view} layout={x ? (wide ? "side" : "bottom") : "none"} labels={labels} onPick={(k) => pick(k)} onState={setState} hold={(w) => { world.current = w; }}
        className={state === "failed" ? "" : "h-[calc(100dvh-3.75rem)] min-h-[34rem]"} fallback={failed} />
      {state !== "failed" && (
        <>
          <nav aria-label="Where you are" className="bv-hud left-3 top-3 flex max-w-[calc(100%-9rem)] flex-wrap items-center gap-1.5 md:left-5 md:top-5">
            {view.kind === "plan" ? <span className="chip bg-(--ink)! text-(--white)!" aria-current="true">All six rooms</span> : <button type="button" className="chip bg-(--white)!" onClick={() => go({ kind: "plan" })}><ArrowLeft className="size-4" aria-hidden="true" />All rooms</button>}
            {room && (x ? <button type="button" className="chip bg-(--white)!" onClick={() => go({ kind: "space", space: room })}><i className="dot" style={{ background: spaces[room].colour }} aria-hidden="true" />{spaces[room].short}</button> : <span className="chip bg-(--ink)! text-(--white)!" aria-current="true"><i className="dot" style={{ background: spaces[room].colour }} aria-hidden="true" />{spaces[room].name}</span>)}
          </nav>
          <Link href={room ? `/beyond/exhibits?space=${room}` : "/beyond/exhibits"} className="chip bv-hud right-3 top-3 bg-(--white)! md:right-5 md:top-5"><List className="size-4" aria-hidden="true" />List view</Link>

          {/* A plan small enough to keep in the corner. It never turns, so each room is always in the same place on it. */}
          <nav aria-label="Rooms" className={`bv-hud bottom-3 left-3 size-[7.5rem] rounded-full bg-(--white) shadow-[0_0_0_1.5px_var(--ink)] md:bottom-5 md:left-5 ${open && !wide ? "hidden" : ""}`}>
            <button type="button" className="absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-(--ink)" style={{ background: view.kind === "plan" ? "var(--ink)" : "transparent" }} aria-label="All six rooms" aria-current={view.kind === "plan" ? "true" : undefined} onClick={() => go({ kind: "plan" })} />
            {spaceIds.map((id, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2, on = room === id; return <button key={id} type="button" className="absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-110" style={{ left: `${50 + Math.cos(a) * 34}%`, top: `${50 + Math.sin(a) * 34}%`, background: spaces[id].colour, boxShadow: on ? "0 0 0 2px var(--white), 0 0 0 4.5px var(--ink)" : "0 0 0 1.5px var(--ink)" }} aria-label={spaces[id].name} aria-current={on ? "true" : undefined} onClick={() => go({ kind: "space", space: id })} />; })}
          </nav>

          {view.kind === "plan" && state === "ready" && <p className="mono bv-hud bottom-5 left-1/2 w-max max-w-[calc(100%-10rem)] -translate-x-1/2 bg-(--white) px-3 py-2 text-center shadow-[0_0_0_1.5px_var(--ink)] max-md:left-auto max-md:right-3 max-md:translate-x-0">Choose a room to step inside</p>}

          {view.kind === "space" && room && !extra && (
            <div className="bv-hud bottom-16 left-[9rem] right-3 flex items-center justify-end gap-2 md:bottom-5 md:left-[10.5rem] md:right-5 md:justify-center">
              <button type="button" className="chip bg-(--white)! px-0! w-[2.375rem] justify-center max-md:hidden!" onClick={() => turnRoom(-1)} aria-label="Previous room"><ArrowLeft className="size-4" aria-hidden="true" /></button>
              <ul aria-label={`In the ${spaces[room].name}`} className="flex gap-1.5 overflow-x-auto p-1">{list.map((t) => <li key={t.key}><button type="button" className="chip bg-(--white)!" onClick={() => pick(t.key, true)}>{t.name}</button></li>)}</ul>
              <button type="button" className="chip bg-(--white)! px-0! w-[2.375rem] justify-center max-md:hidden!" onClick={() => turnRoom(1)} aria-label="Next room"><ArrowRight className="size-4" aria-hidden="true" /></button>
            </div>
          )}

          {open && (
            <div ref={panel} tabIndex={-1} role="region" aria-label={x ? x.title : "Details"} className="bv-hud bv-panel inset-x-0 bottom-0 max-h-[50dvh] overflow-y-auto p-5 pb-16 outline-none min-[900px]:pb-6 min-[900px]:inset-x-auto min-[900px]:bottom-auto min-[900px]:right-5 min-[900px]:top-[4.5rem] min-[900px]:max-h-[calc(100%-6rem)] min-[900px]:w-[24rem] min-[900px]:p-6">
              <div className="flex items-start justify-between gap-3">{room && <SpaceMark space={room} className="muted pt-1" />}<button type="button" className="chip px-0! w-[2.375rem] shrink-0 justify-center" onClick={back} aria-label="Close and step back"><X className="size-4" aria-hidden="true" /></button></div>
              {x && <Piece x={x} f={finish[x.id] ?? 0} on={lit[x.id] ?? false} at={at} of={list.length} act={{ tint, turn, power, step }} />}
              {extra?.startsWith("partner:") && (() => { const p = partners.find((y) => `partner:${y.id}` === extra)!; return <><p className="mono mt-3">{p.role}</p><h2 className="display mt-2 text-[2.4rem]">{p.name}</h2><p className="mt-3">{p.about}</p><p className="mono muted mt-4">{new URL(p.site).hostname}</p></>; })()}
              {extra?.startsWith("table:") && (() => { const t = tables.find((y) => `table:${y.id}` === extra)!, left = seatsLeft(s, t.id), host = speakers.find((y) => y.id === t.host)!; return <><p className="mt-3"><Status x={t} /></p><h2 className="title mt-3 text-[1.9rem]">{t.topic}</h2><p className="mt-3">Hosted by {host.name}. {day(t.start, tz)}, {span(t.start, t.minutes, tz)}.</p><p className="mt-1 font-semibold">{left ? `${left} of ${t.seats} seats left` : "This table is full"}</p><p className="mt-5"><Link className="btn small" href="/beyond/programme#lounge">Go to the lounge<ArrowRight className="size-4" aria-hidden="true" /></Link></p></>; })()}
              {extra === "link:programme" && (() => { const now = sessions.filter((y) => when(y) !== "past").slice(0, 3); return <><h2 className="display mt-3 text-[2.4rem]">What&apos;s on</h2><ul className="mt-3">{now.map((y) => <li key={y.id} className="rule py-3"><p className="flex items-center gap-3"><Status x={y} /><span className="mono muted">{clock(y.start, tz)}</span></p><p className="title mt-1.5 text-[1.125rem]">{y.title}</p></li>)}</ul><p className="mt-4"><Link className="btn small" href="/beyond/programme">Open the programme<ArrowRight className="size-4" aria-hidden="true" /></Link></p></>; })()}
            </div>
          )}
        </>
      )}
    </section>
  );
}
