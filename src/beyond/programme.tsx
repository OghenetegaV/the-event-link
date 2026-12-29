"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { CalendarPlus, Check, Plus } from "lucide-react";
import { polls, sessions, speakers, tables } from "./data";
import { ask, clashes, exhibit, ics, leaveCard, plan, seat, seatsLeft, takeCardDown, tally, vote, when } from "./logic";
import { NOW, day, span, zoneName, type Session } from "./model";
import { attempt, useDemo, useReady } from "./store";
import { Face, Field, PageHead, Status, flash, run } from "./ui";

const person = (id: string) => speakers.find((x) => x.id === id)!;
function Who({ ids }: { ids: string[] }) {
  return <ul className="flex flex-wrap gap-x-6 gap-y-3">{ids.map((id) => <li key={id} className="flex items-center gap-3"><Face who={id} size={44} /><span><b className="block leading-tight">{person(id).name}</b><span className="block text-[0.875rem] leading-tight opacity-75">{person(id).job}</span></span></li>)}</ul>;
}
function calendar(x: Session) {
  const url = URL.createObjectURL(new Blob([ics(x, `${location.origin}/beyond/programme#${x.id}`)], { type: "text/calendar" })), a = document.createElement("a");
  a.href = url; a.download = `form-and-future-${x.id}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  flash("Calendar file downloaded. It's set in UTC, so your calendar shows it at the right hour.");
}
function Mine({ x, light }: { x: Session; light?: boolean }) {
  const s = useDemo(), ready = useReady(), on = ready && s.sessions.includes(x.id);
  return <button type="button" className={`btn small ${light ? "light" : "line"}`} aria-pressed={on} onClick={() => run((st) => plan(st, x.id))}>{on ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}{on ? "On my list" : "Add to my list"}</button>;
}

function Now({ x }: { x: Session }) {
  const s = useDemo(), ready = useReady(), tz = ready ? undefined : "UTC", poll = polls.find((p) => p.session === x.id), t = poll && tally(s, poll.id), voted = ready && t?.mine !== undefined;
  const [q, setQ] = useState(""), [err, setErr] = useState(""), mine = s.questions.filter((y) => y.session === x.id), into = Math.round((NOW - x.start) / 60000);
  const send = (e: React.FormEvent) => { e.preventDefault(); const r = attempt((st) => ask(st, x.id, q)); if (r.ok) { setQ(""); setErr(""); flash(r.note ?? "Sent."); } else setErr(r.error); };
  return (
    <section id="now" className="scroll-mt-16 bg-(--ink) text-(--white)" aria-labelledby="now-h">
      <div className="wrap grid gap-10 py-14 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div id={x.id} className="relative flex aspect-video scroll-mt-20 flex-col justify-between overflow-hidden bg-[#6d45f5] p-[clamp(1rem,3vw,2rem)]">
            <p className="flex items-center justify-between gap-3"><span className="mono badge live">On now</span><span className="mono">{into} min in · {x.minutes - into} to go</span></p>
            <div><p className="mono">{x.kind} · Speaker theatre</p><h2 id="now-h" className="display mt-2 text-[clamp(1.9rem,5.4vw,4.4rem)]">{x.title}</h2></div>
          </div>
          <p className="mono mt-3 text-white/70">{day(x.start, tz)} · {span(x.start, x.minutes, tz)} · captions in English</p>
          <p className="lede mt-5 max-w-[40rem]">{x.about}</p>
          <div className="mt-6"><Who ids={x.speakers} /></div>
          <p className="mt-6 flex flex-wrap gap-2"><Mine x={x} light />{x.exhibit && <Link className="btn small border-white!" href={`/beyond/exhibits/${x.exhibit}`}>See {exhibit(x.exhibit)!.title}</Link>}</p>
        </div>
        <div className="grid content-start gap-10">
          {poll && t && (
            <section aria-labelledby="poll-h">
              <p className="mono text-white/70">Poll · {t.total.toLocaleString("en-GB")} answers</p>
              <h3 id="poll-h" className="title mt-2 text-[1.5rem]">{poll.question}</h3>
              <ul className="mt-4 grid gap-2">{poll.options.map((o, i) => (
                <li key={o}><button type="button" aria-pressed={t.mine === i} onClick={() => run((st) => vote(st, poll.id, i))} className="relative block w-full overflow-hidden border-[1.5px] border-white px-4 py-3 text-left font-semibold [&:focus-visible]:outline-[#cfe82e]">
                  {voted && <span className="absolute inset-y-0 left-0 bg-white/22 transition-[width] duration-500" style={{ width: `${t.share[i]}%` }} aria-hidden="true" />}
                  <span className="relative flex items-center justify-between gap-4"><span className="flex items-center gap-2">{t.mine === i && <Check className="size-4 shrink-0" aria-hidden="true" />}{o}{t.mine === i && <span className="sr-only"> (your answer)</span>}</span>{voted && <span className="mono text-[0.875rem]">{t.share[i]}%</span>}</span>
                </button></li>
              ))}</ul>
              <p className="mt-2.5 text-[0.875rem] text-white/70">{voted ? "Choose another answer to change your vote." : "Answer to see how everyone else did."}</p>
            </section>
          )}
          <form onSubmit={send} noValidate aria-labelledby="q-h" className="[&_:focus-visible]:outline-[#cfe82e]">
            <h3 id="q-h" className="title text-[1.5rem]">Ask the speakers</h3>
            <div className="mt-3 [&_.err]:text-[#ffb4a6]! [&_.hint]:text-white/70!"><Field label="Your question" hint={`${q.trim().length} of 280. Questions are read out in the last ten minutes.`} error={err}>{(p) => <textarea {...p} className="min-h-24!" value={q} onChange={(e) => setQ(e.target.value)} />}</Field></div>
            <p className="mt-3"><button type="submit" className="btn small light">Send question</button></p>
            {ready && mine.length > 0 && <ul className="mt-5" aria-label="Questions you've sent">{mine.map((y) => <li key={y.at + y.text} className="border-t border-white/30 py-2.5 text-[0.9375rem]"><span className="mono mr-2 text-white/70">Sent</span>{y.text}</li>)}</ul>}
          </form>
        </div>
      </div>
    </section>
  );
}

function Row({ x }: { x: Session }) {
  const s = useDemo(), ready = useReady(), tz = ready ? undefined : "UTC", w = when(x), clash = ready ? clashes(s).find((p) => p.some((y) => y.id === x.id))?.find((y) => y.id !== x.id) : undefined;
  return (
    <li id={x.id} className="rule grid scroll-mt-20 gap-x-8 gap-y-3 py-7 md:grid-cols-[11rem_1fr]">
      <p className="mono pt-1.5">{span(x.start, x.minutes, tz)}<br /><span className="muted">{x.minutes} min</span></p>
      <div>
        <p className="flex flex-wrap items-center gap-3"><Status x={x} /><span className="mono muted">{x.kind}</span></p>
        <h3 className="title mt-2.5 text-[clamp(1.5rem,3vw,2.1rem)]">{x.title}</h3>
        <p className="mt-2 max-w-[44rem]">{x.about}</p>
        <div className="mt-4"><Who ids={x.speakers} /></div>
        {w === "past" && (x.film ? <video className="mt-5 aspect-video w-full max-w-[44rem] bg-(--ink)" controls preload="none" playsInline poster="/recordings/beyond-walk.jpg" aria-label={`${x.title}. A silent film, 55 seconds.`}><source src={x.film} type="video/mp4" /></video> : <p className="mono mt-5 inline-block border-[1.5px] border-(--ink) px-3 py-2">The recording is being captioned. Back here tomorrow.</p>)}
        {w !== "past" && <p className="mt-5 flex flex-wrap gap-2"><Mine x={x} /><button type="button" className="btn small line" onClick={() => calendar(x)}><CalendarPlus className="size-4" aria-hidden="true" />Calendar file</button>{x.exhibit && <Link className="btn small line" href={`/beyond/exhibits/${x.exhibit}`}>See {exhibit(x.exhibit)!.title}</Link>}</p>}
        {clash && <p className="mt-3 max-w-[44rem] border-l-4 border-(--ink) pl-3 font-medium">This overlaps with “{clash.title}” on your list. Both are kept: whichever you miss, you can watch again afterwards.</p>}
      </div>
    </li>
  );
}

function Lounge() {
  const s = useDemo(), ready = useReady(), tz = ready ? undefined : "UTC", form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState({ role: "", topic: "", consent: false }), [err, setErr] = useState<{ field?: string; text: string } | null>(null);
  const post = (e: React.FormEvent) => { e.preventDefault(); const r = attempt((st) => leaveCard(st, v)); if (r.ok) { setErr(null); setV({ role: "", topic: "", consent: false }); flash(r.note ?? "Done."); } else { setErr({ field: r.field, text: r.error }); requestAnimationFrame(() => (form.current?.querySelector("[aria-invalid='true']") as HTMLElement | null)?.focus()); } };
  const at = (f: string) => (err?.field === f ? err.text : undefined);
  return (
    <section id="lounge" className="scroll-mt-16" style={{ background: "#ff8fb5" }} aria-labelledby="lounge-h">
      <div className="wrap py-16">
        <p className="mono">06 · Networking lounge</p>
        <h2 id="lounge-h" className="display mt-3 text-[clamp(2.4rem,7vw,5.5rem)]">Pull up a chair</h2>
        <p className="lede mt-4 max-w-[40rem]">Small video tables with one subject and one host. Eight seats each, so everyone gets to speak.</p>
        <ul className="mt-8 grid gap-1.5 md:grid-cols-3">{tables.map((t) => { const left = seatsLeft(s, t.id), mine = ready && s.seats.includes(t.id), full = !mine && left === 0; return (
          <li key={t.id} className="flex flex-col bg-(--white) p-5">
            <p className="flex items-center justify-between gap-3"><Status x={t} /><span className="mono">{mine ? "Your seat is kept" : full ? "Full" : `${left} of ${t.seats} seats left`}</span></p>
            <h3 className="title mt-4 text-[1.5rem]">{t.topic}</h3>
            <p className="mt-2">{day(t.start, tz)}, {span(t.start, t.minutes, tz)}</p>
            <p className="mb-5 mt-3 flex items-center gap-3"><Face who={t.host} size={40} /><span className="text-[0.9375rem] leading-tight">Hosted by <b>{person(t.host).name}</b></span></p>
            <p className="mt-auto"><button type="button" className={`btn small ${mine ? "line" : ""}`} disabled={full} onClick={() => run((st) => seat(st, t.id))}>{mine ? "Give up my seat" : full ? "No seats left" : "Keep me a seat"}</button></p>
          </li>
        ); })}</ul>
        <div className="mt-1.5 grid gap-8 bg-(--white) p-5 md:grid-cols-[1fr_1.2fr] md:p-8">
          <div><h3 className="title text-[1.75rem]">Leave a card on the wall</h3><p className="mt-2 max-w-[26rem]">Say what you do and what you&apos;d like to talk about. Other visitors in the lounge can see it, and nobody else.</p></div>
          {!ready ? null : !s.profile ? <p className="self-center"><Link className="btn line" href="/beyond/visit">Sign in to leave a card</Link><span className="mt-2 block text-[0.9375rem]">Seats and cards need a name, so hosts know who&apos;s at the table.</span></p> : s.card ? (
            <div className="border-[1.5px] border-(--ink) p-5"><p className="mono muted">Your card</p><p className="title mt-2 text-[1.375rem]">{s.profile.name}</p><p className="font-semibold">{s.card.role}</p><p className="mt-2">“{s.card.topic}”</p><p className="mt-4"><button type="button" className="btn small line" onClick={() => run(takeCardDown)}>Take it down</button></p></div>
          ) : (
            <form ref={form} noValidate onSubmit={post} className="grid gap-4">
              <Field label="What you do" error={at("role")}>{(p) => <input {...p} type="text" value={v.role} maxLength={60} onChange={(e) => setV({ ...v, role: e.target.value })} />}</Field>
              <Field label="What you'd like to talk about" hint={`${v.topic.trim().length} of 160`} error={at("topic")}>{(p) => <input {...p} type="text" value={v.topic} onChange={(e) => setV({ ...v, topic: e.target.value })} />}</Field>
              <div><label className="tick"><input type="checkbox" checked={v.consent} aria-invalid={at("consent") ? true : undefined} onChange={(e) => setV({ ...v, consent: e.target.checked })} /><span>Show my name and this card to other visitors in the lounge.</span></label>{at("consent") && <p className="err mt-2">{at("consent")}</p>}</div>
              {err && !err.field && <p className="err" role="alert">{err.text}</p>}
              <p><button type="submit" className="btn small">Put it on the wall</button></p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function Programme() {
  const ready = useReady(), tz = ready ? undefined : "UTC", live = sessions.find((x) => when(x) === "live");
  const days = [...new Set(sessions.map((x) => day(x.start, tz)))];
  return (
    <>
      <PageHead kicker="Speaker theatre · 4 to 14 May 2028" title="Programme">Talks, studio visits and films. Every session is free, captioned, and there to watch again afterwards. <span className="font-semibold">Times are shown in {ready ? `your time zone (${zoneName()})` : "UTC"}.</span></PageHead>
      {live && <Now x={live} />}
      <section className="wrap pb-16 pt-6" aria-label="All sessions">
        {days.map((d) => <div key={d} className="mt-10"><h2 className="display text-[clamp(1.8rem,4.5vw,3.2rem)]">{d}</h2><ul className="mt-4">{sessions.filter((x) => day(x.start, tz) === d && x !== live).map((x) => <Row key={x.id} x={x} />)}</ul>{sessions.filter((x) => day(x.start, tz) === d).length === 1 && sessions.find((x) => day(x.start, tz) === d) === live && <p className="rule muted py-6">Today&apos;s session is on now, at the top of this page.</p>}</div>)}
      </section>
      <Lounge />
    </>
  );
}
