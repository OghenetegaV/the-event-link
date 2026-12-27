"use client";
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { dayIds, days, halls, themes, type Day, type HallId } from "./model";
import { count, everyone, timeOf } from "./logic";
import { useReady, useSummit } from "./store";
import { Slants } from "./ui";
import { closes, opens, placeOf, places, size, stands, whereabouts, type Level, type Spot } from "./venue";
import type { createVenue, View } from "./venue-scene";

type Scene = ReturnType<typeof createVenue>;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The time, who is where, and what's on. Shared by the home page and the venue page. */
function useMoment(startDay: Day, start: number) {
  const state = useSummit();
  const [day, setDay] = useState<Day>(startDay);
  const [minute, setMinute] = useState(start);
  const time = timeOf(minute);
  const spots = useMemo(() => whereabouts(everyone(state), state.sessions, day, minute), [state, day, minute]);
  const on = useMemo(() => state.sessions.filter((s) => s.day === day && !s.cancelled && s.start <= time && time < s.end), [state.sessions, day, time]);
  const inside = useMemo(() => spots.filter(Boolean).length, [spots]);
  return { state, day, setDay, minute, setMinute, time, spots, on, inside };
}

function Model({ spots, on, view, chosen, onPick, onFail, className, api, stage }: { spots: (Spot | null)[]; on: { hall: HallId; theme: keyof typeof themes; title: string }[]; view: View; chosen: string; onPick: (id: string) => void; onFail: () => void; className: string; api: React.RefObject<Scene | null>; stage?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef(new Map<string, HTMLElement>());
  const latest = useRef({ spots, on, onPick });
  const [ready, setReady] = useState(false);
  useEffect(() => { latest.current = { spots, on, onPick }; });
  useEffect(() => {
    let gone = false;
    import("./venue-scene").then(({ createVenue }) => {
      if (gone) return;
      api.current = createVenue({
        canvas: canvas.current!, labels: labels.current, people: latest.current.spots.length + 200, still: still(), stage, onPick: (id) => latest.current.onPick(id),
        // On the opening screen the building shares the picture with the headline: beside it on a wide screen, below it on a phone.
        frame: stage ? (w) => (w >= 1024 ? { x: 0.235, y: -0.13, w: 0.5, h: 0.56 } : { x: 0, y: 0.215, w: 1.0, h: 0.3 }) : () => ({ x: 0, y: 0.02, w: 0.96, h: 0.86 }),
      });
      setReady(true);
    }).catch(() => { if (!gone) onFail(); });
    return () => { gone = true; api.current?.dispose(); api.current = null; };
    // The building is made once. Everything after that is sent to it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (ready) api.current?.show(spots, new Map(on.map((s) => [s.hall, themes[s.theme].colour]))); }, [ready, spots, on, api]);
  useEffect(() => { if (ready) api.current?.view(view); }, [ready, view, api]);
  useEffect(() => { if (ready) api.current?.choose(chosen); }, [ready, chosen, api]);
  return (
    <div className={`venue overflow-hidden ${className}`} aria-hidden="true">
      <canvas ref={canvas} className="transition-opacity duration-1000" style={{ opacity: ready ? 1 : 0 }} />
      {places.filter((p) => p.kind === "hall" || p.id === "expo" || p.id === "cafe" || p.id === "entrance").map((p) => {
        const live = on.find((s) => s.hall === p.hall);
        return (
          <span key={p.id} ref={(el) => { if (el) labels.current.set(p.id, el); }} className={`venue-label ${p.kind === "hall" && p.w > 10 ? "" : "max-md:hidden"}`} data-lit={live ? "" : undefined} style={{ opacity: 0, "--theme": live && themes[live.theme].colour } as React.CSSProperties}>
            <b>{p.id === "entrance" ? "Entrance" : p.name.replace("Workshop ", "WS ")}</b>
          </span>
        );
      })}
    </div>
  );
}

/** The same building as a drawing. It needs no graphics power and works everywhere. */
export function FlatPlan({ level, spots, on, chosen, onPick, stand, mini }: { stand?: string; mini?: boolean; level: Level; spots: (Spot | null)[]; on: { hall: HallId; theme: keyof typeof themes }[]; chosen?: string; onPick?: (id: string) => void }) {
  const dots = useMemo(() => {
    const d: Record<string, string> = {};
    for (const s of spots) if (s?.level === level) d[s.theme ?? "none"] = (d[s.theme ?? "none"] ?? "") + `M${s.x.toFixed(1)} ${s.y.toFixed(1)}h0`;
    return Object.entries(d);
  }, [spots, level]);
  return (
    <svg viewBox={`-0.5 -0.5 ${size.w + 1} ${size.h + 1}`} className="w-full" aria-hidden="true" fill="none" strokeWidth="0.15">
      <rect width={size.w} height={size.h} rx="0.6" fill="#0d1613" stroke="#2f4a40" />
      {places.filter((p) => p.level === level).map((p) => {
        const live = on.find((s) => s.hall === p.hall);
        return <rect key={p.id} x={p.x} y={p.y} width={p.w} height={p.h} rx="0.3" fill={live ? themes[live.theme].colour : "#121c18"} fillOpacity={live ? 0.3 : 1} stroke={chosen === p.id ? "#fff" : live ? themes[live.theme].colour   : "#3e5a50"} strokeWidth={chosen === p.id ? 0.4 : 0.15} onClick={() => onPick?.(p.id)} className={onPick && "cursor-pointer"} />;
      })}
      {level === 0 && stands.map((s) => <rect key={s.code} x={s.x} y={s.y} width={s.w} height={s.h} fill={s.code === stand ? "#e6fff5" : "#21332d"} pointerEvents="none" />)}
      {dots.map(([t, d]) => <path key={t} d={d} stroke={t === "none" ? "#c9f5e3" : themes[t as keyof typeof themes].colour} strokeWidth="0.42" strokeLinecap="round" pointerEvents="none" />)}
      {places.filter((p) => p.level === level && (!mini || p.id === chosen)).map((p) => (
        <text key={p.id} x={p.x + p.w / 2} y={p.y + (mini ? p.h / 2 + 1 : p.h > 9 ? 2.2 : p.h / 2 + 0.4)} textAnchor="middle" fill="#f0f5f2" stroke="#0a110f" strokeWidth="0.45" paintOrder="stroke" fontSize={mini ? 3 : p.w > 14 ? 1.7 : p.w > 6 ? 1.15 : 0.95} fontWeight="550" pointerEvents="none">{p.w < 14 && !mini ? p.name.split(" ").reduce<string[]>((l, w) => (l.length && (l.at(-1) + w).length < p.w * 1.35 ? [...l.slice(0, -1), `${l.at(-1)} ${w}`] : [...l, w]), []).map((line, n) => <tspan key={n} x={p.x + p.w / 2} dy={n ? "1.15em" : 0}>{line}</tspan>) : p.id === "entrance" ? "Entrance" : p.name}</text>
      ))}
    </svg>
  );
}

function DayTabs({ day, set }: { day: Day; set: (d: Day) => void }) {
  return (
    <div role="group" aria-label="Day" className="segs">
      {dayIds.map((d) => <button key={d} type="button" aria-pressed={day === d} onClick={() => set(d)} className="seg">{days[d].short}</button>)}
    </div>
  );
}
function Scrub({ day, minute, set }: { day: Day; minute: number; set: (m: number) => void }) {
  return <input type="range" className="scrub" aria-label="Time of day" aria-valuetext={`${timeOf(minute)}, ${days[day].long}`} min={opens} max={closes} step={15} value={minute} onChange={(e) => set(Number(e.target.value))} style={{ "--at": `${((minute - opens) / (closes - opens)) * 100}%` } as React.CSSProperties} />;
}

/** A room drawn as a small glass box, to scale with the others. It fills with its theme's colour while a session is on. */
function Iso({ w, d }: { w: number; d: number }) {
  const k = 1.22, tall = 4.2;
  const at = (x: number, y: number, z: number) => `${(42 + (x - w / 2 - (y - d / 2)) * k * 0.866).toFixed(1)},${(33 + (x - w / 2 + y - d / 2) * k * 0.5 - z * k).toFixed(1)}`;
  const ring = (z: number) => [at(0, 0, z), at(w, 0, z), at(w, d, z), at(0, d, z)].join(" ");
  return (
    <svg viewBox="0 0 84 54" className="iso" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
      <polygon className="fill" points={ring(0)} /><polygon points={ring(tall)} />
      {[[0, 0], [w, 0], [w, d], [0, d]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${at(x, y, 0)}L${at(x, y, tall)}`} />)}
    </svg>
  );
}

/** The opening scene: the building, hour by hour, and what's on in every room. */
export function Hero({ children }: { children: React.ReactNode }) {
  const m = useMoment(1, 10 * 60 + 30);
  const { minute, setMinute, day, setDay } = m;
  const ready = useReady();
  const api = useRef<Scene | null>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [level, setLevel] = useState<Level>(0);
  // Once somebody takes hold of the day, it stays where they put it.
  const touched = useRef(false);

  useEffect(() => {
    // The break is ending. Once the building has assembled, people walk in and all four themes light up.
    const calm = still();
    const t = setTimeout(() => { if (touched.current) return; setMinute(10 * 60 + 45); setPlaying(!calm); }, calm ? 0 : 2600);
    return () => clearTimeout(t);
  }, [setMinute]);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") setMinute((x) => { const next = x + 15; if (next <= closes) return next; setPlaying(false); return x; }); }, 2600);
    return () => clearInterval(t);
  }, [playing, setMinute]);
  const hold = (x: number) => { touched.current = true; setPlaying(false); setMinute(x); };

  return (
    <section className="hero" aria-labelledby="summit">
      <div className="glow" />
      {ready && !failed && <Model {...m} stage view="both" chosen="" onPick={() => {}} onFail={() => setFailed(true)} api={api} className="hero-scene" />}
      <div className="hero-shade" /><div className="lines" /><div className="grain" /><Slants className="right-0 top-24 h-[26rem] w-[44%] max-lg:hidden" />
      <div className="hero-top"><div className="page hero-copy">{children}{failed && <div className="pointer-events-auto mt-8 grid max-w-xl gap-3"><FlatPlan level={level} {...m} /><button type="button" className="btn quiet small justify-self-start" onClick={() => setLevel(level ? 0 : 1)}>Show the {level ? "ground" : "upper"} floor</button></div>}</div></div>
      <div className="page pb-12 sm:pb-16">
        <div className="player px-2.5 sm:px-3">
          <div className="flex items-center gap-x-2 py-2.5 sm:gap-x-5">
            <button type="button" aria-label={playing ? "Pause the day" : "Play the day"} onClick={() => { touched.current = true; if (!playing && minute >= closes) setMinute(opens); setPlaying(!playing); }} className="icon-btn hover:bg-frost hover:text-night">{playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4 translate-x-px" aria-hidden="true" />}</button>
            <p className="time w-[3.3rem] shrink-0 text-lg sm:w-[4.4rem] sm:text-2xl">{m.time}</p>
            <DayTabs day={day} set={(d) => { touched.current = true; setDay(d); setPlaying(false); }} />
            <div className="grow max-md:hidden"><Scrub day={day} minute={minute} set={hold} /></div>
            <p className="eyebrow shrink-0 pr-2 max-xl:hidden">{m.inside.toLocaleString("en-GB")} in the building</p>
          </div>
          <div className="md:hidden"><Scrub day={day} minute={minute} set={hold} /></div>
        </div>
        <ul className="tiles mt-[3px]" aria-label="On now, room by room">
          {(Object.keys(halls) as HallId[]).map((h) => {
            const live = m.on.find((s) => s.hall === h), place = placeOf(h)!;
            const next = m.state.sessions.filter((s) => s.day === day && s.hall === h && !s.cancelled && s.start > m.time).sort((a, b) => a.start.localeCompare(b.start))[0];
            const inner = <><span className="flex items-start justify-between gap-3"><Iso w={place.w} d={place.h} />{live && <span className="tag hue">Now</span>}</span><span className="eyebrow mt-3">{halls[h].name}</span><b className={`mt-1 ${live ? "" : "font-normal! muted"}`}>{live ? live.title : next ? `Next at ${next.start}` : "Finished for the day"}</b></>;
            return <li key={h} className="card" data-live={live ? "" : undefined} style={live ? ({ "--theme": themes[live.theme].colour } as React.CSSProperties) : undefined}>{live ? <Link href={`/nexus/programme/${live.id}`} className="now">{inner}</Link> : <div className="now">{inner}</div>}</li>;
          })}
        </ul>
      </div>
    </section>
  );
}

/** Find any room, on the model or the flat plan, or straight from the list. */
export function VenueExplorer() {
  const m = useMoment(1, 10 * 60 + 45);
  const ready = useReady();
  const api = useRef<Scene | null>(null);
  const [mode, setMode] = useState<"model" | "plan" | null>(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<View>("both");
  const [chosen, setChosen] = useState("");
  const [search, setSearch] = useState("");
  // Phones start with the light, flat plan. Anyone can switch.
  const shown = failed ? "plan" : (mode ?? (ready && matchMedia("(min-width: 48rem)").matches ? "model" : "plan"));
  const words = search.trim().toLowerCase();
  const firms = m.state.companies.filter((c) => c.stand);
  const found = [
    ...places.filter((p) => !words || `${p.name} ${p.about} ${p.hall ? m.state.sessions.filter((s) => s.hall === p.hall).map((s) => s.title).join(" ") : ""}`.toLowerCase().includes(words)).map((p) => ({ key: p.id, place: p.id, name: p.name, where: p.level ? "Upper floor" : "Ground floor" })),
    ...(words ? firms.filter((c) => `${c.name} ${c.stand} ${c.line}`.toLowerCase().includes(words)).map((c) => ({ key: c.id, place: "expo", name: c.name, where: `Stand ${c.stand}, Exhibition` })) : []),
  ];
  const place = placeOf(chosen);
  const today = place?.hall ? m.state.sessions.filter((s) => s.hall === place.hall && s.day === m.day && !s.cancelled).sort((a, b) => a.start.localeCompare(b.start)) : [];
  const level: Level = view === "both" ? (place?.level ?? 0) : view;
  function pick(id: string) { setChosen(id === chosen ? "" : id); const p = placeOf(id); if (p && view !== "both") setView(p.level); }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {([["both", "Both floors"], [0, "Ground"], [1, "Upper"]] as const).filter(([v]) => shown === "model" || v !== "both").map(([v, t]) => <button key={t} type="button" aria-pressed={shown === "model" ? view === v : level === v} onClick={() => { setView(v); setChosen(""); }} className="btn quiet small">{t}</button>)}
          {shown === "model" && <span className="flex gap-2"><button type="button" aria-label="Turn left" className="btn quiet small" onClick={() => api.current?.turn(0.6)}><RotateCw className="size-4" aria-hidden="true" /></button><button type="button" aria-label="Turn right" className="btn quiet small" onClick={() => api.current?.turn(-0.6)}><RotateCcw className="size-4" aria-hidden="true" /></button></span>}
          {!failed && <button type="button" className="link ml-auto min-h-11" onClick={() => setMode(shown === "model" ? "plan" : "model")}>{shown === "model" ? "Flat plan" : "See it in 3D"}</button>}
        </div>
        {failed && <p role="status" className="mt-3 muted">This device can&apos;t show the 3D model, so here&apos;s the flat plan. Everything works the same way.</p>}
        <div className="panel mt-3 overflow-hidden">
          {shown === "model" && ready ? <Model {...m} view={view} chosen={chosen} onPick={pick} onFail={() => setFailed(true)} api={api} className="relative h-[26rem] sm:h-[38rem]" /> : <div className="p-2 sm:p-4"><FlatPlan level={level} {...m} chosen={chosen} onPick={pick} /></div>}
          <div className="border-t border-edge px-4 py-2 sm:px-6"><div className="flex flex-wrap items-center gap-x-6"><p className="time w-[4.6rem] text-2xl">{m.time}</p><DayTabs day={m.day} set={m.setDay} /><p className="eyebrow sm:ml-auto">{m.inside.toLocaleString("en-GB")} in the building</p></div><Scrub day={m.day} minute={m.minute} set={m.setMinute} /></div>
        </div>
        <p className="mt-4 text-sm muted">Each light is one person, in the session they&apos;ve saved. {shown === "model" && "Drag to turn the building, or choose a room to go closer."}</p>
      </div>
      <div>
        <label htmlFor="find-place" className="eyebrow">Find a room, a stand or a session</label>
        <input id="find-place" type="search" className="input mt-2" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div aria-live="polite">
          {place && (
            <section className="panel mt-4 p-5" aria-labelledby="chosen-place">
              <div className="flex items-start justify-between gap-3"><h3 id="chosen-place" className="h3">{place.name}</h3><button type="button" className="link min-h-11 -my-2" onClick={() => setChosen("")}>Close</button></div>
              <p className="mt-1">{place.about}</p>
              <p className="mt-3"><strong>Getting there: </strong>{place.route}</p>
              {place.id === "expo" && <ul className="mt-4 grid gap-1">{firms.map((c) => <li key={c.id}><Link className="flex gap-3 py-1 hover:underline" href={`/nexus/partners#${c.id}`}><span className="time w-9">{c.stand}</span>{c.name}</Link></li>)}</ul>}
              {today.length > 0 && <><h4 className="mt-4 font-semibold">{days[m.day].long}</h4><ul className="mt-1">{today.map((s) => <li key={s.id}><Link href={`/nexus/programme/${s.id}`} className="flex gap-3 py-1.5 hover:underline"><span className="time w-12 shrink-0">{s.start}</span>{s.title}</Link></li>)}</ul></>}
            </section>
          )}
          {words && <p className="mt-3 text-sm muted">{found.length ? count(found.length, "match", "matches") : "Nothing matches. Try a room name, a company or a word from a session title."}</p>}
        </div>
        <ul className="mt-3 max-h-[30rem] overflow-y-auto border-b border-edge" tabIndex={0} aria-label="Places">
          {found.map((f) => <li key={f.key} className="border-t border-edge"><button type="button" aria-pressed={chosen === f.place} onClick={() => setChosen(f.place)} className="flex w-full items-baseline justify-between gap-4 px-1 py-2.5 text-left hover:underline aria-pressed:font-semibold"><span>{f.name}</span><span className="text-sm muted">{f.where}</span></button></li>)}
        </ul>
      </div>
    </div>
  );
}
