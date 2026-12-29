"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Power, RotateCcw, RotateCw } from "lucide-react";
import { exhibits, sessions, speakers } from "./data";
import { enquire, exhibit, maker, see, shown } from "./logic";
import { clock, day, span } from "./model";
import { hasForm } from "./forms";
import { attempt, update, useDemo, useReady } from "./store";
import { Field, Keep, Picture, SpaceMark, Status } from "./ui";
import type { createViewer } from "./viewer";

type Viewer = ReturnType<typeof createViewer>;
function Turntable({ id, onViewer }: { id: string; onViewer: (v: Viewer | null) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), x = exhibit(id)!, [state, setState] = useState<"loading" | "ready" | "failed">("loading"), tell = useRef(onViewer);
  useEffect(() => { tell.current = onViewer; });
  useEffect(() => {
    let off = false, v: Viewer | null = null;
    const fail = () => { if (!off) setState("failed"); };
    import("./viewer").then(({ createViewer }) => {
      if (off || !canvas.current || !hasForm(id)) return fail();
      try { v = createViewer({ canvas: canvas.current, id, still: matchMedia("(prefers-reduced-motion: reduce)").matches }); tell.current(v); setState("ready"); } catch { fail(); }
    }, fail);
    return () => { off = true; v?.dispose(); tell.current(null); };
  }, [id]);
  return (
    <div className="bv-viewer aspect-square max-h-[calc(100svh-9rem)] w-full overflow-hidden">
      {state === "failed" ? <div className="absolute inset-0 [&_img]:size-full [&_img]:object-cover"><Picture x={x} sizes="(min-width: 1024px) 50vw, 100vw" priority /></div> : <canvas ref={canvas} role="img" aria-label={`${x.title}, shown as a 3D model you can turn.`} />}
      {state === "loading" && <div className="bv-load bg-(--white)!"><div className="bar" /></div>}
      {state === "ready" && <p className="mono muted pointer-events-none absolute bottom-3 left-4">Drag to turn</p>}
      {state === "failed" && <p className="mono absolute bottom-3 left-4 bg-(--white) px-2 py-1">Shown as a photograph on this device</p>}
    </div>
  );
}

function Ask({ id }: { id: string }) {
  const s = useDemo(), ready = useReady(), x = exhibit(id)!, m = maker(s, x.exhibitor), form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState({ name: "", email: "", message: "", consent: false }), [err, setErr] = useState<{ field?: string; text: string } | null>(null), [sent, setSent] = useState(false), [seeded, setSeeded] = useState(false);
  useEffect(() => { if (ready && !seeded && s.profile) queueMicrotask(() => { setSeeded(true); setV((p) => ({ ...p, name: p.name || s.profile!.name, email: p.email || s.profile!.email })); }); }, [ready, seeded, s.profile]);
  const mine = s.enquiries.filter((e) => e.exhibit === id);
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const r = attempt((st) => enquire(st, { exhibit: id, ...v }));
    if (r.ok) { setErr(null); setSent(true); setV((p) => ({ ...p, message: "", consent: false })); return; }
    setErr({ field: r.field, text: r.error });
    requestAnimationFrame(() => (form.current?.querySelector("[aria-invalid='true']") as HTMLElement | null)?.focus());
  };
  const at = (f: string) => (err?.field === f ? err.text : undefined);
  return (
    <section id="ask" className="rule scroll-mt-20 bg-(--white)" aria-labelledby="ask-h">
      <div className="wrap grid gap-10 py-16 md:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 id="ask-h" className="display text-[clamp(2rem,5vw,3.6rem)]">Ask {m.name}</h2>
          <p className="mt-4 max-w-[26rem]">Prices, delivery, a commission, or simply how it&apos;s made. Your message goes straight to the studio, and they answer by email.</p>
          {ready && mine.length > 0 && <div className="mt-8"><h3 className="mono">Sent from this device</h3><ul className="mt-2">{mine.map((e) => <li key={e.id} className="rule py-3"><p className="text-[0.9375rem]">“{e.message}”</p><p className="mono muted mt-1.5">{e.reply ? "Answered" : "Waiting for a reply"} · <Link className="link" href="/beyond/visit#enquiries">See it in My visit</Link></p></li>)}</ul></div>}
        </div>
        {sent ? (
          <div role="status" className="self-start border-[1.5px] border-(--ink) p-6"><p className="flex items-center gap-2 font-semibold"><Check className="size-5" aria-hidden="true" />Sent to {m.name}</p><p className="mt-2">Their reply will come to your email, and it&apos;ll also appear in My visit.</p><p className="mt-5 flex flex-wrap gap-2"><Link className="btn small" href="/beyond/visit#enquiries">Open My visit</Link><button type="button" className="btn small line" onClick={() => setSent(false)}>Ask something else</button></p></div>
        ) : (
          <form ref={form} noValidate onSubmit={send} className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Your name" error={at("name")}>{(p) => <input {...p} type="text" autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />}</Field>
              <Field label="Email" error={at("email")}>{(p) => <input {...p} type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />}</Field>
            </div>
            <Field label="Your question" hint={`${v.message.trim().length} of 1,000 characters`} error={at("message")}>{(p) => <textarea {...p} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} />}</Field>
            <div><label className="tick"><input type="checkbox" checked={v.consent} aria-invalid={at("consent") ? true : undefined} aria-describedby={at("consent") ? "consent-e" : undefined} onChange={(e) => setV({ ...v, consent: e.target.checked })} /><span>Share my name and email with {m.name} so they can reply. They won&apos;t be used for anything else.</span></label>{at("consent") && <p id="consent-e" className="err mt-2">{at("consent")}</p>}</div>
            {err && !err.field && <p className="err" role="alert">{err.text}</p>}
            <p><button type="submit" className="btn">Send to {m.name}<ArrowRight className="size-4" aria-hidden="true" /></button></p>
          </form>
        )}
      </div>
    </section>
  );
}

export function ExhibitPage({ id }: { id: string }) {
  const s = useDemo(), raw = exhibit(id)!, x = shown(s, raw), m = maker(s, x.exhibitor), viewer = useRef<Viewer | null>(null);
  const [finish, setFinish] = useState(0), [lit, setLit] = useState(false);
  useEffect(() => { update((st) => see(st, id)); }, [id]);
  const room = exhibits.filter((e) => e.space === x.space), nextOne = room[(room.findIndex((e) => e.id === id) + 1) % room.length], talk = sessions.find((t) => t.exhibit === id), ready = useReady(), tz = ready ? undefined : "UTC";
  return (
    <>
      <article className="wrap grid gap-x-12 gap-y-8 pb-16 pt-6 lg:grid-cols-2">
        <div className="lg:sticky lg:top-[4.75rem] lg:self-start">
          <Turntable id={id} onViewer={(v) => { viewer.current = v; }} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className="btn small line px-0! w-[2.375rem]" onClick={() => viewer.current?.turn(-0.7)} aria-label="Turn it to the left"><RotateCcw className="size-4" aria-hidden="true" /></button>
            <button type="button" className="btn small line px-0! w-[2.375rem]" onClick={() => viewer.current?.turn(0.7)} aria-label="Turn it to the right"><RotateCw className="size-4" aria-hidden="true" /></button>
            {x.switch && <button type="button" className="btn small line" aria-pressed={lit} onClick={() => { viewer.current?.power(!lit); setLit(!lit); }}><Power className="size-4" aria-hidden="true" />{x.switch}: {lit ? "on" : "off"}</button>}
            {x.finishes && <fieldset className="ml-auto flex items-center gap-2.5"><legend className="sr-only">Finish</legend><span className="mono" aria-hidden="true">{x.finishes[finish].name}</span>{x.finishes.map((c, i) => <button key={c.name} type="button" className="swatch" aria-pressed={i === finish} aria-label={c.name} onClick={() => { setFinish(i); viewer.current?.tint(c.colour); }}><i style={{ background: c.colour }} /></button>)}</fieldset>}
          </div>
        </div>
        <div className="lg:pt-6">
          <nav aria-label="Where this is"><Link href={`/beyond/exhibits?space=${x.space}`}><SpaceMark space={x.space} /></Link></nav>
          <h1 className="display mt-4 text-[clamp(2.8rem,7.5vw,6rem)]">{x.title}</h1>
          <p className="mt-3 text-[1.125rem] font-semibold">{x.kind} · {m.name}, {x.year}</p>
          <p className="lede mt-5">{x.summary}</p>
          <p className="mt-6 flex flex-wrap gap-2"><Link className="btn" href="#ask">Ask the maker</Link><Keep id={x.id} title={x.title} className="btn line" /><Link className="btn line" href={`/beyond/explore?exhibit=${x.id}`}>See it in its room</Link></p>
          <div className="mt-10 grid max-w-[38rem] gap-4 text-[1.0625rem]">{x.story.map((p) => <p key={p}>{p}</p>)}</div>
          <dl className="mt-10">{x.facts.map(([k, val]) => <div key={k} className="rule grid grid-cols-[9.5rem_1fr] gap-4 py-3"><dt className="mono pt-0.5">{k}</dt><dd className="font-medium">{val}</dd></div>)}</dl>
          <section className="mt-10 border-[1.5px] border-(--ink) p-6" aria-labelledby="maker-h">
            <p className="mono muted">The maker</p><h2 id="maker-h" className="title mt-2 text-[1.75rem]">{m.name}</h2><p className="mt-1 font-semibold">{m.tagline}</p><p className="mt-3">{m.about}</p>
            <dl className="mono mt-4 flex flex-wrap gap-x-6 gap-y-1"><div><dt className="sr-only">Based in</dt><dd>{m.city}, {m.country}</dd></div><div><dt className="sr-only">Founded</dt><dd>Since {m.founded}</dd></div><div><dt className="sr-only">Website</dt><dd>{m.site.replace("https://", "")}</dd></div></dl>
          </section>
          {talk && <Link href={`/beyond/programme#${talk.id}`} className="mt-4 block bg-(--ink) p-6 text-(--white)"><span className="flex flex-wrap items-center gap-3"><Status x={talk} /><span className="mono text-white/75">{day(talk.start, tz)} · {clock(talk.start, tz)}</span></span><span className="title mt-3 block text-[1.5rem]">{talk.title}</span><span className="mt-1 block text-white/80">{talk.kind} with {talk.speakers.map((p) => speakers.find((y) => y.id === p)!.name).join(" and ")} · {span(talk.start, talk.minutes, tz)}</span></Link>}
        </div>
      </article>
      <Ask id={id} />
      <Link href={`/beyond/exhibits/${nextOne.id}`} className="group block bg-(--ink) text-(--white)"><span className="wrap flex items-end justify-between gap-6 py-14"><span><span className="mono text-white/70">Next in the {x.space === "gallery" ? "gallery" : x.space === "showcase" ? "showcase" : "installations"}</span><span className="display mt-2 block text-[clamp(2.4rem,7vw,5.5rem)]">{nextOne.title}</span></span><ArrowRight className="size-10 shrink-0 transition-transform group-hover:translate-x-2" aria-hidden="true" /></span></Link>
    </>
  );
}
