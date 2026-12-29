"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { tables } from "./data";
import { clashes, exhibit, exhibitor, next, plan, rate, session, signIn, signOut } from "./logic";
import { ago, day, span, type Session } from "./model";
import { attempt, useDemo, useReady } from "./store";
import { Field, PageHead, Status, Tile, flash, run } from "./ui";

function SignIn() {
  const [v, setV] = useState({ name: "", email: "" }), [err, setErr] = useState<{ field?: string; text: string } | null>(null), form = useRef<HTMLFormElement>(null);
  const go = (e: React.FormEvent) => { e.preventDefault(); const r = attempt((st) => signIn(st, v)); if (r.ok) flash(r.note ?? "Signed in."); else { setErr({ field: r.field, text: r.error }); requestAnimationFrame(() => (form.current?.querySelector("[aria-invalid='true']") as HTMLElement | null)?.focus()); } };
  const at = (f: string) => (err?.field === f ? err.text : undefined);
  return (
    <section className="bg-(--white)" aria-labelledby="in-h">
      <div className="wrap grid gap-8 py-12 md:grid-cols-[1fr_1.2fr]">
        <div><h2 id="in-h" className="title text-[1.9rem]">Sign in to keep it everywhere</h2><p className="mt-2 max-w-[26rem]">Without signing in, what you save stays on this device. With a name and an email you can also take a seat in the lounge, and makers know who they&apos;re answering.</p></div>
        <form ref={form} noValidate onSubmit={go} className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name" error={at("name")}>{(p) => <input {...p} type="text" autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />}</Field>
          <Field label="Email" error={at("email")}>{(p) => <input {...p} type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />}</Field>
          <p className="sm:col-span-2"><button type="submit" className="btn">Sign in</button></p>
        </form>
      </div>
    </section>
  );
}
function Feedback() {
  const s = useDemo(), [rating, setRating] = useState(s.feedback?.rating ?? 0), [text, setText] = useState(s.feedback?.text ?? ""), [err, setErr] = useState("");
  const send = (e: React.FormEvent) => { e.preventDefault(); const r = attempt((st) => rate(st, { rating, text })); if (r.ok) { setErr(""); flash(r.note ?? "Thank you."); } else setErr(r.error); };
  return (
    <form onSubmit={send} noValidate className="grid max-w-[38rem] gap-5">
      <fieldset className="fld"><legend>How was your visit?</legend><div className="mt-1 flex flex-wrap gap-2">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="chip cursor-pointer has-checked:bg-(--ink) has-checked:text-(--white) has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-(--focus)"><input type="radio" name="rating" className="sr-only" checked={rating === n} onChange={() => setRating(n)} />{n}<span className="sr-only"> out of 5</span></label>)}</div><p className="hint">1 is poor, 5 is excellent.</p></fieldset>
      <Field label="Anything we should change?" optional hint={`${text.trim().length} of 600`}>{(p) => <textarea {...p} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
      {err && <p className="err" role="alert">{err}</p>}
      <p><button type="submit" className="btn">{s.feedback ? "Update my feedback" : "Send feedback"}</button></p>
    </form>
  );
}

export function Visit() {
  const s = useDemo(), ready = useReady(), tz = ready ? undefined : "UTC";
  if (!ready) return <PageHead kicker="Kept for you" title="My visit" />;
  const saved = s.saved.map(exhibit).filter((x) => !!x), mine = s.sessions.map(session).filter((x): x is Session => !!x).sort((a, b) => a.start - b.start), hits = clashes(s), on = next(s), seats = tables.filter((t) => s.seats.includes(t.id));
  return (
    <>
      <PageHead kicker={s.profile ? `Signed in as ${s.profile.email}` : "Kept on this device"} title={s.profile ? `Hello, ${s.profile.name.split(" ")[0]}` : "My visit"}>
        {s.profile ? <button type="button" className="link text-[1rem] font-semibold" onClick={() => run(signOut)}>Sign out</button> : "The exhibits you save, the sessions you plan and the questions you send, all in one place."}
      </PageHead>
      {!s.profile && <SignIn />}
      {on && <Link href={`/beyond/explore?exhibit=${on.id}`} className="group block bg-(--ink) text-(--white)"><span className="wrap flex items-center justify-between gap-6 py-7"><span><span className="mono text-white/70">Carry on where you stopped</span><span className="title mt-1 block text-[1.6rem]">{on.title}, by {exhibitor(on.exhibitor).name}</span></span><ArrowRight className="size-7 shrink-0 transition-transform group-hover:translate-x-1.5" aria-hidden="true" /></span></Link>}

      <section className="wrap py-14" aria-labelledby="saved-h">
        <h2 id="saved-h" className="display text-[clamp(1.9rem,4.5vw,3.4rem)]">Saved exhibits{saved.length > 0 && <span className="mono ml-3 align-middle">{saved.length}</span>}</h2>
        {saved.length ? <div className="mt-6 grid grid-cols-2 gap-1.5 md:grid-cols-3 xl:grid-cols-4">{saved.map((x) => <Tile key={x.id} x={x} />)}</div> : <p className="rule mt-5 max-w-[40rem] pt-5">Nothing yet. Use the bookmark on any exhibit and it&apos;s kept here. <Link className="link font-semibold" href="/beyond/exhibits">See what&apos;s on show</Link></p>}
      </section>

      <section className="rule" aria-labelledby="plan-h">
        <div className="wrap py-14">
          <h2 id="plan-h" className="display text-[clamp(1.9rem,4.5vw,3.4rem)]">My sessions{mine.length > 0 && <span className="mono ml-3 align-middle">{mine.length}</span>}</h2>
          {hits.length > 0 && <p className="mt-5 max-w-[46rem] border-l-4 border-(--ink) pl-3 font-medium">{hits.map(([a, b]) => `“${a.title}” and “${b.title}” overlap.`).join(" ")} You can keep both: every session can be watched again afterwards.</p>}
          {mine.length ? <ul className="mt-5">{mine.map((x) => <li key={x.id} className="rule grid items-center gap-x-8 gap-y-2 py-5 md:grid-cols-[13rem_1fr_auto]"><p className="mono">{day(x.start, tz)}<br />{span(x.start, x.minutes, tz)}</p><div><p><Status x={x} /></p><h3 className="title mt-2 text-[1.375rem]"><Link className="link decoration-transparent hover:decoration-current" href={`/beyond/programme#${x.id}`}>{x.title}</Link></h3></div><p><button type="button" className="btn small line" onClick={() => run((st) => plan(st, x.id))}>Remove<span className="sr-only"> {x.title}</span></button></p></li>)}</ul> : <p className="rule mt-5 max-w-[40rem] pt-5">No sessions planned. <Link className="link font-semibold" href="/beyond/programme">Look through the programme</Link> and add the ones you want.</p>}
          {seats.length > 0 && <><h3 className="mono mt-10">Seats in the lounge</h3><ul className="mt-2">{seats.map((t) => <li key={t.id} className="rule flex flex-wrap items-center justify-between gap-3 py-4"><span><b>{t.topic}</b><span className="block text-[0.9375rem]">{day(t.start, tz)}, {span(t.start, t.minutes, tz)}</span></span><Link className="link font-semibold" href="/beyond/programme#lounge">Open the lounge</Link></li>)}</ul></>}
        </div>
      </section>

      <section id="enquiries" className="rule scroll-mt-16 bg-(--white)" aria-labelledby="enq-h">
        <div className="wrap py-14">
          <h2 id="enq-h" className="display text-[clamp(1.9rem,4.5vw,3.4rem)]">Questions to makers{s.enquiries.length > 0 && <span className="mono ml-3 align-middle">{s.enquiries.length}</span>}</h2>
          {s.enquiries.length ? <ul className="mt-5 grid gap-1.5 lg:grid-cols-2">{[...s.enquiries].reverse().map((e) => { const x = exhibit(e.exhibit)!, m = exhibitor(x.exhibitor); return (
            <li key={e.id} className="border-[1.5px] border-(--ink) p-5">
              <p className="flex flex-wrap items-center justify-between gap-3"><span className="mono">To {m.name} · about <Link className="link" href={`/beyond/exhibits/${x.id}`}>{x.title}</Link></span><span className={`mono badge ${e.reply ? "live" : ""}`}>{e.reply ? "Answered" : "Waiting for a reply"}</span></p>
              <p className="mt-3">“{e.message}”</p><p className="mono muted mt-1.5">You · {ago(e.at)}</p>
              {e.reply ? <div className="mt-4 border-l-4 border-(--ink) pl-4"><p>{e.reply.text}</p><p className="mono muted mt-1.5">{m.name} · {ago(e.reply.at)}</p></div> : <p className="mt-4 text-[0.9375rem]">Makers usually answer within a day. The reply also goes to {e.email}.</p>}
            </li>
          ); })}</ul> : <p className="rule mt-5 max-w-[40rem] pt-5">You haven&apos;t written to anyone yet. Every exhibit has an “Ask the maker” form at the foot of its page.</p>}
        </div>
      </section>

      <section className="rule" aria-labelledby="fb-h"><div className="wrap grid gap-8 py-14 md:grid-cols-[1fr_1.3fr]"><div><h2 id="fb-h" className="display text-[clamp(1.9rem,4.5vw,3.4rem)]">Tell the curators</h2><p className="mt-3 max-w-[24rem]">This is the exhibition&apos;s first year without a building. What worked, and what got in your way?</p>{s.feedback && <p className="mono mt-4">You gave it {s.feedback.rating} out of 5</p>}</div><Feedback /></div></section>
    </>
  );
}
