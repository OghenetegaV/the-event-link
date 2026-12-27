"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { qrPath } from "@/lib/qr";
import { calendar, download, when } from "./format";
import { cancelPlace, clashes, count, earned, everyone, instead, patchPerson, personByCode, planOf, recover, sayHello, setDays, setSharing, showCode, toggleSession, unread, versionOf } from "./logic";
import { certificateDays, dayIds, days, halls, help, statusNames, themes, types, venue, type Day, type Person, type Session, type State } from "./model";
import { as, attempt, setDevice, update, useClock, useDevice, useOnline, useReady, useSummit } from "./store";
import { ChangeNote, Field, PageTop, SaveButton, SessionRow, Theme, tint, useMe } from "./ui";
import { FlatPlan } from "./venue-explorer";
import { placeOf } from "./venue";

const tabs = [["schedule", "Schedule"], ["pass", "Pass"], ["people", "People"], ["after", "After"], ["details", "Details"]] as const;
type Tab = (typeof tabs)[number][0];

export function MySummit() {
  const ready = useReady(), me = useMe();
  // Links in messages carry a code. It's used once and taken out of the address bar.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const code = q.get("code");
    if (!code) return;
    update((s) => { const p = personByCode(s, code); if (p) setDevice({ me: p.id }); return s; });
    history.replaceState(null, "", location.pathname + location.hash);
  }, []);
  if (!ready) return <div className="min-h-[70vh]" />;
  return me ? <Portal me={me} /> : <SignIn />;
}

function SignIn() {
  const s = useSummit(), online = useOnline();
  const [code, setCode] = useState(""), [email, setEmail] = useState("");
  const [wrong, setWrong] = useState(""), [sent, setSent] = useState(false);
  return (
    <>
      <PageTop title="My summit"><p>Use the link in your confirmation email, or type your pass code.</p></PageTop>
      <div className="page grid gap-14 pb-28 md:grid-cols-2">
        <form noValidate onSubmit={(e) => { e.preventDefault(); const p = personByCode(s, code); if (p) setDevice({ me: p.id }); else setWrong(code.trim() ? "That code isn't one of ours. It's eight letters and numbers, printed under your QR code" : "Type your pass code"); }}>
          <h2 className="h3 mb-4">I have my code</h2>
          <Field label="Pass code" autoComplete="off" autoCapitalize="characters" value={code} error={wrong} onChange={(e) => { setCode(e.target.value); setWrong(""); }} />
          <button className="btn mt-4">Open My summit</button>
        </form>
        <form noValidate onSubmit={(e) => { e.preventDefault(); if (!online) return; update((x) => recover(x, as("Website"), email)); setSent(true); }}>
          <h2 className="h3 mb-4">I&apos;ve lost it</h2>
          <Field label="The email you registered with" type="email" autoComplete="email" required value={email} onChange={(e) => { setEmail(e.target.value); setSent(false); }} />
          <button className="btn quiet mt-4" disabled={!email.trim()}>Send me my link</button>
          <p role="status" className="mt-4">{sent && "If that address is registered, a link is on its way to it."}{!online && "You're offline. Call the help desk instead, and they can find you by name."}</p>
          <p className="mt-4 muted">No luck? Call the help desk on {help.phone}.</p>
        </form>
      </div>
    </>
  );
}

function Portal({ me }: { me: Person }) {
  const [tab, setTab] = useState<Tab>("schedule");
  const s = useSummit(), online = useOnline();
  const fresh = useDevice().welcome === me.id;
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1); setTab(tabs.some(([t]) => t === h) ? (h as Tab) : "schedule"); };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const first = me.name.split(" ")[0];
  if (me.status !== "confirmed") return <NotYet me={me} />;
  return (
    <div className="page pb-28 pt-8 sm:pt-12">
      <div className="no-print flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-edge pb-3">
        <h1 className="h3">{first}&apos;s summit</h1>
        <nav aria-label="My summit" className="-mx-2 max-w-full overflow-x-auto"><ul className="flex">{tabs.map(([t, n]) => <li key={t}><a href={`#${t}`} aria-current={tab === t ? "page" : undefined} className="flex min-h-11 items-center px-2 underline-offset-8 hover:underline aria-[current]:font-semibold aria-[current]:underline sm:px-3.5">{n}</a></li>)}</ul></nav>
      </div>
      {!online && <p role="status" className="no-print mt-5 rounded-md border border-(--line-strong) px-4 py-3">You&apos;re offline. Your pass and schedule are saved here. Changes will have to wait, and the programme may have moved since you last connected.</p>}
      {fresh && tab === "schedule" && <div className="panel mt-6 p-6"><p className="h3">You&apos;re coming, {first}</p><p className="mt-2 max-w-2xl">Your code is <strong className="time text-lg">{showCode(me.code)}</strong>. We&apos;ve sent it to you as well. Open this page once on your phone before you travel, and it works without internet.</p><button type="button" className="btn small mt-4" onClick={() => setDevice({ welcome: undefined })}>Got it</button></div>}
      {tab === "schedule" && <Schedule me={me} s={s} />}
      {tab === "pass" && <Pass me={me} />}
      {tab === "people" && <People me={me} s={s} />}
      {tab === "after" && <After me={me} s={s} />}
      {tab === "details" && <Details me={me} />}
    </div>
  );
}

function NotYet({ me }: { me: Person }) {
  const s = useSummit();
  const ahead = everyone(s).filter((p) => p.type === me.type && p.status === "waiting" && p.at < me.at).length;
  const words: Record<string, [string, string]> = {
    review: ["We're reading your request", "A person looks at every one. We aim to answer within two working days, and we'll email you either way. There's nothing else you need to do."],
    waiting: ["You're on the waiting list", `${ahead ? `There ${ahead === 1 ? "is one person" : `are ${ahead} people`} ahead of you.` : "You're first in line."} If a place comes up it's yours automatically, and we'll email you straight away.`],
    declined: ["We can't offer you this place", `${me.decision ? `${me.decision} ` : ""}You're still welcome to register as an attendee.`],
    cancelled: ["Your place is cancelled", "Thanks for letting us know, so somebody else can come. If your plans change, you can register again."],
  };
  const [title, text] = words[me.status];
  return <><PageTop title={title}><p>{text}</p></PageTop><div className="page pb-28"><p className="mb-6">{me.name}, {types[me.type].name.toLowerCase()}. Code <span className="time text-lg">{showCode(me.code)}</span></p><div className="flex flex-wrap gap-3">{(me.status === "declined" || me.status === "cancelled") && <Link href="/nexus/register?as=general" onClick={() => setDevice({ me: "" })} className="btn">Register as an attendee</Link>}<Link href="/nexus/programme" className="btn quiet">See the programme</Link><button type="button" className="link min-h-11 px-3" onClick={() => setDevice({ me: "" })}>Sign out</button></div></div></>;
}

/* ---------- Schedule ---------- */

function Schedule({ me, s }: { me: Person; s: State }) {
  const clock = useClock(), online = useOnline();
  const plan = planOf(s, me.saved), live = plan.filter((x) => !x.cancelled);
  const news = unread(s, me);
  const pairs = clashes(s, me.saved);
  const waits = s.sessions.filter((x) => s.waits[x.id]?.includes(me.id));
  const now = clock.day ? live.find((x) => x.day === clock.day && x.start <= clock.time && clock.time < x.end) : undefined;
  const next = clock.over ? undefined : clock.day ? live.find((x) => x.day > clock.day! || (x.day === clock.day && x.start > clock.time)) : live[0];
  const stale = me.taken !== undefined && me.taken < versionOf(s);
  const [said, setSaid] = useState("");
  function takeCalendar() {
    const ctx = as(me.name);
    // Cancelled sessions go in too, marked as cancelled, so an older copy gets cleaned up.
    download("nexus-summit.ics", "text/calendar", calendar(plan, s, versionOf(s), ctx.now));
    update((x) => patchPerson(x, me.id, { taken: versionOf(x) }));
    setSaid("Downloaded. Opening it replaces any older copy.");
  }
  const drop = (id: string) => { const r = attempt((x) => toggleSession(x, as(me.name), me.id, id)); setSaid(r.ok ? "Done. Your schedule is updated." : `${r.why}.`); };
  return (
    <>
      {news.length > 0 && (
        <section className="arrive mt-8 rounded-[9px] border border-(--mint) p-6 sm:p-8" aria-labelledby="news">
          <div className="flex flex-wrap items-start justify-between gap-4"><h2 id="news" className="h3">{news.length === 1 ? "One of your sessions has changed" : `${news.length} changes to your sessions`}</h2><button type="button" className="btn small no-print" onClick={() => update((x) => patchPerson(x, me.id, { seen: x.changes.length }))}>Got it</button></div>
          <ul className="mt-3">{news.map((c) => { const x = s.sessions.find((y) => y.id === c.session)!; const swap = x.cancelled ? instead(s, x, me.saved)[0] : undefined; return (
            <li key={c.id} className="grid gap-x-6 border-t border-edge py-4 sm:grid-cols-[8rem_1fr]"><p className="time pt-0.5 text-[0.95rem] muted">{when(c.at)}</p><div><Link href={`/nexus/programme/${x.id}`} className="link">{x.title}</Link><ChangeNote id={c.id} />{swap && <div className="mt-3 flex flex-wrap items-center gap-3"><p>At the same time: <Link href={`/nexus/programme/${swap.id}`} className="link">{swap.title}</Link></p><SaveButton session={swap} /></div>}</div></li>); })}</ul>
        </section>
      )}

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <NextUp x={next} now={now} over={clock.over} />
        <div className="panel no-print p-6">
          <h2 className="h3">Announcements</h2>
          <ul className="mt-3 max-h-64 overflow-y-auto" tabIndex={0} aria-label="Announcements">{s.notices.map((n) => <li key={n.id} className="border-t border-edge py-3"><p className="font-semibold">{n.title}{n.urgent && <span className="tag ml-2">Urgent</span>}</p><p>{n.text}</p><p className="text-sm muted">{when(n.at)}</p></li>)}</ul>
        </div>
      </div>

      {pairs.length > 0 && (
        <section className="mt-6 rounded-[10px] border border-(--line-strong) p-6" aria-labelledby="clash">
          <h2 id="clash" className="h3">{pairs.length === 1 ? "Two of your sessions overlap" : `${pairs.length} overlaps in your schedule`}</h2>
          <ul>{pairs.map(([a, b]) => <li key={a.id + b.id} className="mt-4 border-t border-edge pt-4"><p className="muted">{days[a.day].long}. Which one do you want to keep?</p><div className="mt-3 grid gap-3 md:grid-cols-2">{[[a, b], [b, a]].map(([keep, lose]) => <button key={keep.id} type="button" disabled={!online} onClick={() => drop(lose.id)} className="choice text-left" style={tint(keep.theme)}><span><span className="time text-lg">{keep.start} to {keep.end}</span><span className="block font-semibold">{keep.title}</span><span className="text-sm muted">Keep this one. {halls[keep.hall].name}</span></span></button>)}</div></li>)}</ul>
        </section>
      )}

      <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
        <h2 className="h2">Your schedule</h2>
        <div className="no-print flex flex-wrap gap-2"><button type="button" className="btn quiet small" onClick={takeCalendar} disabled={!plan.length}>Add to my calendar</button><button type="button" className="btn quiet small" onClick={() => print()}>Print</button></div>
      </div>
      <p className="mt-2 text-sm muted">Programme version {versionOf(s)}, checked {when(as("").now)}</p>
      {stale && <p className="mt-3">The calendar file you downloaded is version {me.taken}. <button type="button" className="link" onClick={takeCalendar}>Replace it with version {versionOf(s)}</button></p>}
      <p role="status" className="mt-2">{said}</p>
      {waits.length > 0 && <div className="mt-5"><h3 className="font-semibold">Waiting for a place</h3><ul>{waits.map((x) => <SessionRow key={x.id} session={x} level="h4" />)}</ul></div>}
      {!plan.length && <div className="panel mt-6 p-8"><p className="text-lg">Nothing saved yet. {me.interests.length ? "Here's what matches your interests." : "Start with the programme."}</p><Link href="/nexus/programme" className="btn mt-4">See the programme</Link></div>}
      {!plan.length && me.interests.length > 0 && <ul className="mt-6">{s.sessions.filter((x) => me.interests.includes(x.theme) && me.days.includes(x.day) && !x.cancelled).slice(0, 5).map((x) => <SessionRow key={x.id} session={x} />)}</ul>}
      {dayIds.filter((d) => plan.some((x) => x.day === d)).map((d) => <section key={d} className="mt-9" aria-labelledby={`mine-${d}`}><h3 id={`mine-${d}`} className="h3 mb-3">{days[d].long}{clock.day === d && ", today"}</h3><ul>{plan.filter((x) => x.day === d).map((x) => <SessionRow key={x.id} session={x} level="h4" />)}</ul></section>)}
    </>
  );
}

function NextUp({ x, now, over }: { x?: Session; now?: Session; over: boolean }) {
  const { day, time } = useClock();
  if (!x) return <div className="panel p-7 sm:p-9"><h2 className="h2">{over ? "That's a wrap" : "Nothing else today"}</h2><p className="mt-3 text-lg muted">{over ? "Tell us how it went, collect your certificate and find the slides." : "Your saved sessions are finished."}</p>{over && <a href="#after" className="btn mt-6">Rate and collect</a>}</div>;
  const place = placeOf(x.hall)!;
  const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const wait = day === x.day ? mins(x.start) - mins(time) : null;
  return (
    <section className="lit grid gap-6 p-7 sm:p-9 md:grid-cols-[1fr_14rem]" style={tint(x.theme)} aria-label="Your next session">
      <div>
        {now && <p className="mb-3">On now until {now.end}: <strong>{now.title}</strong></p>}
        <p className="eyebrow key text-frost!">{wait !== null ? (wait >= 60 ? `Next, in ${Math.floor(wait / 60)} hr ${wait % 60} min` : `Next, in ${wait} minutes`) : day ? "Next, tomorrow" : "First up"}</p>
        <h2 className="mt-3 text-[clamp(1.8rem,3.4vw,2.8rem)]! leading-[1.02]! tracking-[-0.035em]!"><Link href={`/nexus/programme/${x.id}`} className="hover:underline">{x.title}</Link></h2>
        <p className="time mt-4 text-3xl">{x.start}</p>
        <p className="font-semibold">{halls[x.hall].name}{day !== x.day && `, ${days[x.day].long}`}</p>
        <p className="mt-1 muted">{place.route}</p>
      </div>
      <div className="self-center rounded-md bg-night p-1.5 max-md:hidden"><FlatPlan level={place.level} spots={[]} on={[x]} chosen={x.hall} mini /></div>
    </section>
  );
}

/* ---------- Pass ---------- */

function Pass({ me }: { me: Person }) {
  const [big, setBig] = useState(false);
  const qr = useMemo(() => qrPath(me.code), [me.code]);
  useEffect(() => {
    if (!big) return;
    let lock: { release: () => Promise<void> } | undefined;
    const hold = () => { if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").then((l) => { lock = l; }).catch(() => {}); };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setBig(false);
    hold();
    document.addEventListener("visibilitychange", hold);
    addEventListener("keydown", key);
    return () => { document.removeEventListener("visibilitychange", hold); removeEventListener("keydown", key); lock?.release().catch(() => {}); };
  }, [big]);
  const code = <svg viewBox={`-3 -3 ${qr.size + 6} ${qr.size + 6}`} role="img" aria-label={`QR code for pass ${showCode(me.code)}`} className="w-full bg-white" shapeRendering="crispEdges"><path d={qr.d} fill="#000" /></svg>;
  if (big) return <div role="dialog" aria-modal="true" aria-label="Pass, full screen" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-white p-5 text-center text-black"><p className="text-3xl font-semibold">{me.name}</p><div className="w-[min(88vw,64dvh)]">{code}</div><p className="time text-3xl">{showCode(me.code)}</p><button type="button" autoFocus className="btn border-black! bg-black! text-white! focus-visible:outline-black!" onClick={() => setBig(false)}>Close</button></div>;
  return (
    <div className="mx-auto mt-10 max-w-md">
      <article className="overflow-hidden rounded-[9px] bg-white text-night">
        <div className="flex h-3" aria-hidden="true">{Object.values(themes).map((t) => <span key={t.name} className="grow" style={{ background: t.colour }} />)}</div>
        <div className="p-7 sm:p-9">
          <h2 className="text-4xl! leading-none! tracking-[-0.03em]!">{me.name}</h2>
          <p className="mt-2 text-lg">{[me.role, me.org].filter(Boolean).join(", ")}</p>
          <p className="mt-4"><span className="tag bg-night! text-white!">{types[me.type].name}</span></p>
          <div className="mt-5">{code}</div>
          <p className="time mt-2 text-center text-3xl">{showCode(me.code)}</p>
          <dl className="mt-5 grid gap-3 border-t border-night/25 pt-5"><div><dt className="text-sm">Days</dt><dd className="font-semibold">{me.days.map((d) => days[d].short).join(", ")} October 2027</dd></div><div><dt className="text-sm">Where</dt><dd className="font-semibold">{venue.name}, {venue.area}</dd></div></dl>
        </div>
      </article>
      <div className="no-print mt-5 flex flex-wrap gap-3"><button type="button" className="btn grow" onClick={() => setBig(true)}>Show full screen</button><button type="button" className="btn quiet" onClick={() => print()}>Print</button></div>
      <p className="no-print mt-5 muted">It works without internet once you&apos;ve opened it. Flat battery? Give your name at registration and show photo ID.</p>
    </div>
  );
}

/* ---------- People ---------- */

function People({ me, s }: { me: Person; s: State }) {
  const [looking, setLooking] = useState(me.lookingFor ?? "");
  const [said, setSaid] = useState<Record<string, string>>({});
  const [more, setMore] = useState(12);
  const shared = (p: Person) => p.interests.filter((i) => me.interests.includes(i)).length * 2 + p.saved.filter((x) => me.saved.includes(x)).length;
  const others = useMemo(() => everyone(s).filter((p) => p.open && p.id !== me.id && p.status === "confirmed").sort((a, b) => shared(b) - shared(a)), [s, me]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <h2 className="h2">Who sees you</h2>
        <p className="muted">Both of these start switched off. Turn them off again whenever you like.</p>
        <label className="choice"><input type="checkbox" checked={me.open} onChange={(e) => update((x) => patchPerson(x, me.id, { open: e.target.checked }))} /><span><span className="block font-semibold">Let other attendees find me</span><span className="text-sm muted">They see your name, what you do and what you&apos;re looking for. Never your email.</span></span></label>
        <label className="choice"><input type="checkbox" checked={me.share} onChange={(e) => update((x) => setSharing(x, me.id, e.target.checked))} /><span><span className="block font-semibold">Let exhibitors keep my details</span><span className="text-sm muted">Only when they scan your pass on their stand. Switching this off removes you from every list.</span></span></label>
        {me.open && <form onSubmit={(e) => { e.preventDefault(); update((x) => patchPerson(x, me.id, { lookingFor: looking.trim() })); setSaid({ ...said, me: "Saved." }); }}><Field label="Who would you like to meet?" area maxLength={160} value={looking} onChange={(e) => setLooking(e.target.value)} /><button className="btn small mt-3">Save</button><span role="status" className="ml-3">{said.me}</span></form>}
      </div>
      <div>
        <h2 className="h2">People to meet</h2>
        <p className="mb-5 mt-2 muted">Closest match first, by the themes you both follow and the sessions you&apos;ve both saved.</p>
        {!me.open ? <p className="panel p-6">Let other attendees find you, and you&apos;ll be able to see them too.</p> : (
          <><ul className="border-b border-edge">{others.slice(0, more).map((p) => { const both = p.saved.filter((x) => me.saved.includes(x)).length; return (
            <li key={p.id} className="flex flex-wrap items-start justify-between gap-4 border-t border-edge py-5"><div className="min-w-0 max-w-xl"><h3 className="h3">{p.name}</h3><p className="muted">{[p.role, p.org].filter(Boolean).join(", ")}</p>{p.lookingFor && <p className="mt-1.5">{p.lookingFor}</p>}<div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{p.interests.filter((i) => me.interests.includes(i)).map((i) => <Theme key={i} id={i} />)}{both > 0 && <span className="text-sm muted">{count(both, "session")} in common</span>}</div></div>
              <div><button type="button" className="btn quiet small" disabled={me.greeted?.includes(p.id)} onClick={() => { const r = attempt((x) => sayHello(x, as(me.name), me.id, p.id)); setSaid({ ...said, [p.id]: r.ok ? "" : `${r.why}.` }); }}>{me.greeted?.includes(p.id) ? "Introduction sent" : "Say hello"}<span className="sr-only"> to {p.name}</span></button><p role="status" className="text-sm">{said[p.id]}</p></div></li>); })}</ul>
          {more < others.length && <button type="button" className="btn quiet mt-6" onClick={() => setMore(more + 12)}>Show more</button>}</>
        )}
      </div>
    </div>
  );
}

/* ---------- Afterwards ---------- */

function After({ me, s }: { me: Person; s: State }) {
  const clock = useClock();
  const came = me.came.filter((d) => clock.over || (clock.day !== null && d <= clock.day));
  const ready = clock.over && earned({ ...me, came });
  const need = Math.min(certificateDays, me.days.length);
  const seen = planOf(s, me.saved).filter((x) => !x.cancelled && came.includes(x.day) && (clock.over || x.day < clock.day! || x.end <= clock.time));
  const [comment, setComment] = useState(me.comment ?? ""), [said, setSaid] = useState("");
  return (
    <div className="mt-10 grid gap-14">
      <section aria-labelledby="cert">
        <h2 id="cert" className="h2 no-print">Your certificate</h2>
        {ready ? <>
          <article className="mt-5 max-w-3xl overflow-hidden rounded-[9px] bg-white text-night"><div className="flex h-4" aria-hidden="true">{Object.values(themes).map((t) => <span key={t.name} className="grow" style={{ background: t.colour }} />)}</div><div className="p-8 sm:p-14"><p className="text-lg">Nexus Summit certifies that</p><p className="mt-3 text-[clamp(2.2rem,6vw,4.2rem)] font-semibold leading-none tracking-[-0.04em] [font-stretch:120%]">{me.name}</p><p className="mt-6 max-w-lg text-lg">attended {count(came.length, "day")} of the summit in London, {came.map((d) => days[d].long).join(", ")} 2027.</p><p className="mt-10 text-sm">Certificate {showCode(me.code)}. A sample certificate from a concept project by The Event Link.</p></div></article>
          <button type="button" className="btn no-print mt-5" onClick={() => print()}>Print or save as PDF</button>
        </> : <div className="panel mt-5 max-w-2xl p-6"><p className="text-lg">{clock.over ? `Certificates need ${count(need, "day")} of attendance, and we have you here for ${came.length}.` : `It'll be here the day after the summit, once you've been scanned in on ${count(need, "day")}. So far: ${came.length}.`}</p>{clock.over && <p className="mt-2 muted">Think we&apos;ve missed a scan? Call the help desk and they can correct it.</p>}</div>}
      </section>
      <section className="no-print" aria-labelledby="rate">
        <h2 id="rate" className="h2">How was it?</h2>
        {!seen.length ? <p className="mt-4 muted">You can rate each session once it&apos;s finished.</p> : <ul className="mt-5 border-b border-edge">{seen.map((x) => (
          <li key={x.id} className="border-t border-edge py-4"><fieldset className="flex flex-wrap items-center justify-between gap-3"><legend className="float-left font-semibold">{x.title}</legend><div className="flex gap-1.5">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="grid size-11 cursor-pointer place-items-center rounded-md border border-(--line-strong) has-checked:bg-frost has-checked:font-semibold has-checked:text-night has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"><input type="radio" name={`rate-${x.id}`} className="sr-only" checked={me.rated?.[x.id] === n} onChange={() => update((y) => patchPerson(y, me.id, { rated: { ...me.rated, [x.id]: n } }))} />{n}<span className="sr-only"> out of 5</span></label>)}</div></fieldset></li>))}</ul>}
        {seen.length > 0 && <form className="mt-6 max-w-2xl" onSubmit={(e) => { e.preventDefault(); update((y) => patchPerson(y, me.id, { comment: comment.trim() })); setSaid("Thank you. The organizers will read it."); }}><Field label="What should we do differently next time?" area value={comment} onChange={(e) => { setComment(e.target.value); setSaid(""); }} /><button className="btn mt-3">Send</button><span role="status" className="ml-4">{said}</span></form>}
      </section>
      <section className="no-print" aria-labelledby="slides">
        <h2 id="slides" className="h2">Slides and notes</h2>
        {!seen.length ? <p className="mt-4 muted">They appear here after each session.</p> : <ul className="mt-5 border-b border-edge">{seen.map((x) => { const files = x.speakers.map((w) => s.speakers.find((p) => p.id === w)).filter((p) => p?.slidesName); return <li key={x.id} className="flex flex-wrap justify-between gap-x-6 border-t border-edge py-3"><span>{x.title}</span><span className="muted">{files.length ? files.map((p) => p!.slidesName).join(", ") : "Not shared yet"}</span></li>; })}</ul>}
      </section>
    </div>
  );
}

/* ---------- Details ---------- */

function Details({ me }: { me: Person }) {
  const [access, setAccess] = useState(me.access ?? ""), [said, setSaid] = useState(""), [sure, setSure] = useState(false), [note, setNote] = useState("");
  const online = useOnline();
  function flip(d: Day) {
    const r = attempt((x) => setDays(x, as(me.name), me.id, me.days.includes(d) ? me.days.filter((y) => y !== d) : [...me.days, d]));
    setSaid(!r.ok ? `${r.why}.` : r.dropped.length ? `Saved. ${count(r.dropped.length, "session")} on that day ${r.dropped.length === 1 ? "has" : "have"} been removed from your schedule.` : "Saved.");
  }
  return (
    <div className="mt-10 grid max-w-3xl gap-12">
      <dl className="grid gap-4 border-b border-edge pb-8 sm:grid-cols-2">{[["Name", me.name], ["Email", me.email], ["Organization", me.org], ["Coming as", types[me.type].name], ["Status", statusNames[me.status]], ["Code", showCode(me.code)]].map(([a, b]) => <div key={a}><dt className="text-sm muted">{a}</dt><dd className="font-semibold break-words">{b}</dd></div>)}</dl>
      <fieldset disabled={!online}><legend className="h3">Which days are you coming?</legend><div className="mt-3 grid gap-2 sm:grid-cols-3">{dayIds.map((d) => <label key={d} className="choice"><input type="checkbox" checked={me.days.includes(d)} onChange={() => flip(d)} />{days[d].short} October</label>)}</div><p role="status" className="mt-2">{said}</p></fieldset>
      <form onSubmit={(e) => { e.preventDefault(); update((x) => patchPerson(x, me.id, { access: access.trim() || undefined })); setNote("Saved. Only the access team can see this."); }}><h2 className="h3 mb-3">What would make it easier for you?</h2><Field label="Access, food, medicine or a quiet place" area value={access} onChange={(e) => { setAccess(e.target.value); setNote(""); }} /><button className="btn small mt-3" disabled={!online}>Save</button><span role="status" className="ml-4">{note}</span></form>
      <section><h2 className="h3">Can&apos;t come any more?</h2><p className="mt-2 muted">Cancelling frees your place, and any workshop places, for the next person.</p>{sure ? <div className="panel mt-4 p-5"><p className="font-semibold">Cancel your place at Nexus Summit?</p><div className="mt-4 flex flex-wrap gap-3"><button type="button" className="btn" onClick={() => update((x) => cancelPlace(x, as(me.name), me.id))}>Yes, cancel it</button><button type="button" className="btn quiet" autoFocus onClick={() => setSure(false)}>Keep my place</button></div></div> : <button type="button" className="btn quiet mt-4" disabled={!online} onClick={() => setSure(true)}>Cancel my place</button>}</section>
      <button type="button" className="link min-h-11 justify-self-start" onClick={() => { setDevice({ me: "" }); history.replaceState(null, "", location.pathname); }}>Sign out on this device</button>
    </div>
  );
}
