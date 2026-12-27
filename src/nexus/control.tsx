"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { download, when } from "./format";
import { affected, alerts, changeSession, checkIn, count, csv, decide, describe, earned, everyone, inOrder, instead, interest, list, message, openings, personById, problems, publish, remindSpeakers, reopen, setFull, setPlaces, setRule, showCode, slotOf, taken, team, versionOf } from "./logic";
import { dayIds, days, halls, statusNames, themes, typeIds, types, type Change, type Day, type HallId, type Person, type PersonType, type Rule, type Session, type Slot, type Status, type ThemeId } from "./model";
import { plain } from "./people";
import { Mark } from "./shell";
import { as, attempt, update, useClock, useReady, useSummit } from "./store";
import { ChangeNote, Field, names, Theme, tint } from "./ui";

const team_ = "Programme team";
const pages = [["", "Overview"], ["/registrations", "Registrations"], ["/programme", "Programme"], ["/people", "Speakers and partners"], ["/messages", "Messages"], ["/reports", "Reports"]];
export function ControlNav() {
  return <Suspense fallback={<Nav path="/nexus/control" />}><Here /></Suspense>;
}
const Here = () => <Nav path={usePathname()} />;
function Nav({ path }: { path: string }) {
  return (
    <aside className="no-print shrink-0 border-edge bg-slab max-lg:border-b lg:w-64 lg:border-r">
      <div className="lg:sticky lg:top-0 lg:p-5">
        <Link href="/nexus" className="flex min-h-11 items-center gap-3 px-4 font-semibold max-lg:pt-2 lg:px-3"><Mark className="h-6" />Control panel</Link>
        <nav aria-label="Control panel" className="overflow-x-auto lg:mt-6"><ul className="flex lg:grid lg:gap-1">{pages.map(([p, n]) => <li key={p}><Link href={`/nexus/control${p}`} aria-current={path === `/nexus/control${p}` ? "page" : undefined} className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-4 hover:bg-edge aria-[current]:bg-[#123a2e] aria-[current]:font-medium aria-[current]:text-(--mint) lg:px-3">{n}</Link></li>)}</ul></nav>
      </div>
    </aside>
  );
}
const Wait = () => <div className="min-h-[60vh]" />;
function Title({ children, aside }: { children: string; aside?: React.ReactNode }) { return <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h1 className="h2">{children}</h1>{aside}</div>; }
function Bar({ value, of, colour = "#fff" }: { value: number; of: number; colour?: string }) { return <div className="h-2 overflow-hidden rounded-full bg-edge" aria-hidden="true"><div className="h-full rounded-full" style={{ width: `${Math.min(100, (value / Math.max(1, of)) * 100)}%`, background: colour }} /></div>; }

/* ---------- Overview ---------- */

export function Overview() {
  const ready = useReady(), s = useSummit(), clock = useClock();
  const all = everyone(s);
  if (!ready) return <Wait />;
  const jobs = alerts(s), now = jobs.filter((a) => a.level === "now"), soon = jobs.filter((a) => a.level === "soon");
  const confirmed = all.filter((p) => p.status === "confirmed");
  const today = clock.day ? confirmed.filter((p) => p.days.includes(clock.day!)) : [];
  const here = today.filter((p) => p.came.includes(clock.day!)).length;
  return (
    <>
      <Title>{clock.over ? "The summit is over" : clock.day ? `${days[clock.day].long}, ${clock.time}` : "Three weeks to go"}</Title>
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-labelledby="needs"><h2 id="needs" className="h3">{now.length ? `${count(now.length, "thing needs", "things need")} you now` : "Nothing needs you right now"}</h2>
          <ul className="mt-4 grid gap-3">{now.map((a) => <li key={a.id} className="rounded-[9px] border border-(--mint) p-5 sm:p-6"><p className="h3">{a.what}</p><p className="mt-1 muted">{a.why}</p><Link href={a.href} className="btn small mt-4">{a.action}</Link></li>)}</ul>
          {soon.length > 0 && <><h2 className="h3 mt-10">This can wait a little</h2><ul className="mt-3 border-b border-edge">{soon.map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-edge py-4"><div className="max-w-xl"><p className="font-semibold">{a.what}</p><p className="text-sm muted">{a.why}</p></div><Link href={a.href} className="link inline-flex min-h-11 items-center">{a.action}</Link></li>)}</ul></>}
        </section>
        <div className="grid content-start gap-6">
          <section className="panel p-6" aria-labelledby="who"><h2 id="who" className="h3">{confirmed.length.toLocaleString("en-GB")} people confirmed</h2><ul className="mt-4 grid gap-3.5">{typeIds.map((t) => { const n = taken(s, t); return <li key={t}><p className="mb-1 flex justify-between"><span>{types[t].plural}</span><span className="time">{n.toLocaleString("en-GB")} of {s.places[t].toLocaleString("en-GB")}</span></p><Bar value={n} of={s.places[t]} /></li>; })}</ul></section>
          {clock.day && <section className="panel p-6" aria-labelledby="in"><h2 id="in" className="h3">Expected in today</h2><p className="time mt-2 text-4xl">{today.length.toLocaleString("en-GB")}</p><p className="muted">{here.toLocaleString("en-GB")} have been scanned in so far.</p></section>}
          <section className="panel p-6" aria-labelledby="recent"><h2 id="recent" className="h3">Latest activity</h2><ul className="mt-3">{s.log.slice(-6).toReversed().map((e) => <li key={e.id} className="border-t border-edge py-2.5"><p>{e.what}</p><p className="text-sm muted">{e.who}, {when(e.at)}</p></li>)}</ul><Link href="/nexus/control/reports#log" className="link mt-2 inline-flex min-h-11 items-center">Full record</Link></section>
        </div>
      </div>
    </>
  );
}

/* ---------- Registrations ---------- */

export function Registrations() {
  const ready = useReady(), s = useSummit();
  const [show, setShow] = useState<Status | "">(""), [type, setType] = useState<PersonType | "">(""), [search, setSearch] = useState(""), [most, setMost] = useState(40), [open, setOpen] = useState("");
  useEffect(() => { const q = new URLSearchParams(location.search).get("show"); if (q && q in statusNames) requestAnimationFrame(() => setShow(q as Status)); }, []);
  const all = everyone(s), words = plain(search.trim());
  const review = all.filter((p) => p.status === "review");
  const found = all.filter((p) => (!show || p.status === show) && (!type || p.type === type) && (!words || plain(`${p.name} ${p.email} ${p.org} ${p.code}`).includes(words)));
  if (!ready) return <Wait />;
  const person = open ? personById(s, open) : undefined;
  return (
    <>
      <Title aside={<button type="button" className="btn quiet small" onClick={() => download("registrations.csv", "text/csv", csv([["Name", "Email", "Organization", "Type", "Status", "Days", "Code"], ...found.map((p) => [p.name, p.email, p.org, types[p.type].name, statusNames[p.status], p.days.join(" "), showCode(p.code)])]))}>Download these {found.length.toLocaleString("en-GB")}</button>}>Registrations</Title>
      {review.length > 0 && <section aria-labelledby="ask" className="mb-12"><h2 id="ask" className="h3 mb-4">Waiting for your decision</h2><ul className="grid gap-4 xl:grid-cols-2">{review.map((p) => <Review key={p.id} p={p} />)}</ul></section>}
      <section aria-labelledby="everyone"><h2 id="everyone" className="h3 mb-4">Everyone</h2>
        <div className="grid gap-4 md:grid-cols-[1fr_13rem_15rem]"><Field label="Find a person" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setMost(40); }} placeholder="Name, email or code" /><Field label="Type" options={[["", "All types"], ...typeIds.map((t) => [t, types[t].plural] as [string, string])]} value={type} onChange={(e) => setType(e.target.value as PersonType)} /><Field label="Status" options={[["", "Any status"], ...Object.entries(statusNames)] as [string, string][]} value={show} onChange={(e) => setShow(e.target.value as Status)} /></div>
        <p role="status" className="mt-4 muted">{count(found.length, "person", "people")}</p>
        <ul className="mt-3 border-b border-edge">{found.slice(0, most).map((p) => <li key={p.id} className="border-t border-edge"><button type="button" onClick={() => setOpen(p.id)} className="grid w-full gap-x-6 py-3 text-left hover:bg-slab sm:grid-cols-[1.3fr_1fr_8rem_11rem]"><span className="font-semibold">{p.name}</span><span className="truncate muted">{p.org}</span><span>{types[p.type].name}</span><span className={p.status === "confirmed" ? "muted" : "font-semibold"}>{statusNames[p.status]}</span></button></li>)}</ul>
        {most < found.length && <button type="button" className="btn quiet mt-5" onClick={() => setMost(most + 100)}>Show more</button>}
        {!found.length && <p className="mt-4">Nobody matches. Check the spelling, or try part of their email address.</p>}
      </section>
      <section aria-labelledby="places" className="mt-14"><h2 id="places" className="h3">Places and rules</h2><p className="mb-4 mt-1 max-w-2xl muted">Raising a limit offers the new places to the waiting list straight away.</p><ul className="border-b border-edge">{typeIds.map((t) => <Places key={t} type={t} />)}</ul></section>
      {person && <PersonDrawer key={person.id} p={person} close={() => setOpen("")} />}
    </>
  );
}
function Review({ p }: { p: Person }) {
  const [why, setWhy] = useState(""), [no, setNo] = useState(false);
  return (
    <li className="panel p-6"><div className="flex flex-wrap justify-between gap-2"><div><h3 className="h3">{p.name}</h3><p className="muted">{[p.role, p.org].filter(Boolean).join(", ")}</p></div><span className="tag soft">{types[p.type].name}</span></div>
      <p className="mt-4">{p.reason}</p>{p.link && <p className="mt-1 break-all text-sm muted">{p.link}</p>}<p className="mt-2 text-sm muted">Asked {when(p.at)}</p>
      {no ? <form className="mt-4" onSubmit={(e) => { e.preventDefault(); update((s) => decide(s, as("Registration lead"), p.id, false, why)); }}><Field label="Reason, in words you'd be happy to receive" hint={`${p.name.split(" ")[0]} will read this`} optional value={why} onChange={(e) => setWhy(e.target.value)} /><div className="mt-3 flex gap-2"><button className="btn small">Send the decision</button><button type="button" className="btn quiet small" onClick={() => setNo(false)}>Back</button></div></form>
        : <div className="mt-4 flex gap-2"><button type="button" className="btn small" onClick={() => update((s) => decide(s, as("Registration lead"), p.id, true))}>Approve<span className="sr-only"> {p.name}</span></button><button type="button" className="btn quiet small" onClick={() => setNo(true)}>Decline<span className="sr-only"> {p.name}</span></button></div>}
    </li>
  );
}
function Places({ type }: { type: PersonType }) {
  const s = useSummit();
  const [n, setN] = useState(String(s.places[type])), [said, setSaid] = useState("");
  return <li className="grid items-end gap-4 border-t border-edge py-4 sm:grid-cols-[1fr_8rem_15rem_auto]"><div className="self-center"><p className="font-semibold">{types[type].plural}</p><p className="text-sm muted">{taken(s, type).toLocaleString("en-GB")} confirmed</p></div><Field label="Places" inputMode="numeric" value={n} onChange={(e) => { setN(e.target.value); setSaid(""); }} /><Field label="How they get in" options={[["open", "Confirmed automatically"], ["code", "Need a code"], ["approval", "Reviewed by a person"]]} value={s.rules[type]} onChange={(e) => { update((x) => setRule(x, as("Registration lead"), type, e.target.value as Rule)); setSaid("Rule saved."); }} /><button type="button" className="btn quiet" onClick={() => { const r = attempt((x) => setPlaces(x, as("Registration lead"), type, Number(n.trim() || NaN))); setSaid(r.ok ? "Saved." : `${r.why}.`); }}>Save<span className="sr-only"> places for {types[type].plural}</span></button><p role="status" className={said ? "sm:col-span-4" : "hidden"}>{said}</p></li>;
}
function Drawer({ title, close, children }: { title: string; close: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close(); }, []);
  return <dialog ref={ref} className="drawer overflow-y-auto" aria-label={title} onClose={close} onClick={(e) => e.target === e.currentTarget && close()}><div className="min-h-full p-6 sm:p-9"><div className="mb-6 flex items-start justify-between gap-4"><h2 className="h2">{title}</h2><button type="button" className="link min-h-11 shrink-0" onClick={close}>Close</button></div>{children}</div></dialog>;
}
function PersonDrawer({ p, close }: { p: Person; close: () => void }) {
  const s = useSummit();
  return (
    <Drawer title={p.name} close={close}>
      <p><span className={`tag ${p.status === "confirmed" ? "soft" : ""}`}>{statusNames[p.status]}</span></p>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">{[["Email", p.email], ["Organization", p.org], ["Role", p.role || "Not given"], ["Coming as", types[p.type].name], ["Code", showCode(p.code)], ["Registered", when(p.at)]].map(([a, b]) => <div key={a}><dt className="text-sm muted">{a}</dt><dd className="break-words font-semibold">{b}</dd></div>)}</dl>
      {p.access && <div className="panel mt-6 p-4"><p className="font-semibold">Access needs</p><p>{p.access}</p><p className="mt-1 text-sm muted">Visible to the access team only.</p></div>}
      {p.decision && <p className="mt-5"><strong>Decision:</strong> {p.decision}</p>}
      {p.reason && (p.status === "confirmed" || p.status === "declined") && <button type="button" className="btn quiet small mt-5" onClick={() => update((x) => reopen(x, as("Registration lead"), p.id))}>Put back for review</button>}
      {p.status === "confirmed" && <fieldset className="mt-8"><legend className="font-semibold">Attendance</legend><p className="text-sm muted">Correct a missed or mistaken scan. Each change is recorded.</p><div className="mt-2 grid gap-2">{p.days.map((d) => <label key={d} className="choice"><input type="checkbox" checked={p.came.includes(d)} onChange={(e) => update((x) => checkIn(x, as("Registration lead"), p.id, d, e.target.checked))} />Here on {days[d].long}</label>)}</div></fieldset>}
      <h3 className="mt-8 font-semibold">Saved sessions</h3><ul className="mt-2 border-b border-edge">{s.sessions.filter((x) => p.saved.includes(x.id)).sort(inOrder).map((x) => <li key={x.id} className="flex gap-4 border-t border-edge py-2"><span className="time w-24 shrink-0">{days[x.day].short}, {x.start}</span>{x.title}</li>)}{!p.saved.length && <li className="border-t border-edge py-2 muted">None yet</li>}</ul>
    </Drawer>
  );
}

/* ---------- Programme ---------- */

export function ProgrammeDesk() {
  const ready = useReady(), s = useSummit(), clock = useClock();
  const [day, setDay] = useState<Day>(1), [open, setOpen] = useState(""), [done, setDone] = useState<Change | null>(null);
  useEffect(() => { const q = new URLSearchParams(location.search).get("open"); if (q) requestAnimationFrame(() => { setOpen(q); }); }, []);
  if (!ready) return <Wait />;
  const n = interest(s), session = s.sessions.find((x) => x.id === open);
  const close = () => { setOpen(""); if (location.search) history.replaceState(null, "", location.pathname); };
  return (
    <>
      <Title aside={<p className="muted">Version {versionOf(s)}</p>}>Programme</Title>
      {done && <div role="status" className="mb-8 rounded-[9px] border border-(--mint) p-5 sm:p-6"><p className="h3">Done. {count(done.told, "person has", "people have")} been told.</p><p className="mt-1">{s.sessions.find((x) => x.id === done.session)?.title}: {describe(s, done).join(". ")}. Every schedule, pass and page on the site already shows it.</p><p className="mt-2"><Link href={`/nexus/programme/${done.session}`} className="link">See it as an attendee does</Link></p></div>}
      <div role="group" aria-label="Day" className="mb-5 flex flex-wrap gap-2">{dayIds.map((d) => <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)} className="btn quiet small">{days[d].short}{clock.day === d && ", today"}</button>)}</div>
      <ul className="border-b border-edge">{s.sessions.filter((x) => x.day === day).sort(inOrder).map((x) => { const saved = n[x.id] ?? 0, seats = halls[x.hall].seats, wait = s.waits[x.id]?.length ?? 0; return (
        <li key={x.id} className="border-t border-edge"><button type="button" onClick={() => { setDone(null); setOpen(x.id); }} className="grid w-full items-center gap-x-6 gap-y-1.5 py-3.5 text-left hover:bg-slab md:grid-cols-[6rem_minmax(0,1fr)_8rem_12rem]">
          <span className="time text-lg">{x.start}</span><span className="min-w-0"><span className="key font-semibold" style={tint(x.theme)}><span className={x.cancelled ? "line-through" : ""}>{x.title}</span></span><span className="block text-sm muted">{names(s, x.speakers)}</span></span><span>{x.cancelled ? <strong>Cancelled</strong> : halls[x.hall].name}</span>
          <span><span className={`mb-1 flex justify-between text-sm ${saved > seats ? "font-semibold" : "muted"}`}><span>{saved} for {seats} seats</span>{saved > seats && <span>Over</span>}{wait > 0 && <span>{wait} waiting</span>}</span><Bar value={saved} of={seats} colour={themes[x.theme].colour} /></span>
        </button></li>); })}</ul>
      {session && <SessionDrawer key={session.id + versionOf(s)} x={session} close={close} done={(c) => { setDone(c); setDay(s.sessions.find((y) => y.id === c.session)!.day); close(); scrollTo(0, 0); }} />}
    </>
  );
}
function SessionDrawer({ x, close, done }: { x: Session; close: () => void; done: (c: Change) => void }) {
  const s = useSummit();
  const [next, setNext] = useState<Slot>(slotOf(x)), [reason, setReason] = useState(""), [wrong, setWrong] = useState("");
  const same = JSON.stringify(next) === JSON.stringify(slotOf(x));
  const issues = same ? [] : problems(s, x.id, next), stop = issues.some((p) => p.stop), hit = affected(s, x.id, next);
  const saved = interest(s)[x.id] ?? 0;
  const bigger = (Object.keys(halls) as HallId[]).filter((h) => h !== x.hall && halls[h].seats >= saved && !problems(s, x.id, { ...slotOf(x), hall: h }).some((p) => p.stop));
  const ideas = bigger.length ? [] : openings(s, x.id).slice(0, 3);
  const swap = instead(s, x, []).slice(0, 2);
  const history = s.changes.filter((c) => c.session === x.id).toReversed();
  function send(slot: Slot, why: string) { const r = attempt((y) => changeSession(y, as(team_), x.id, slot, why)); if (r.ok) done(r.change); else setWrong(`${r.why}.`); }
  return (
    <Drawer title={x.title} close={close}>
      <div className="flex flex-wrap items-center gap-4"><Theme id={x.theme} />{x.cancelled && <span className="tag">Cancelled</span>}</div>
      <p className="mt-3">{days[x.day].long}, {x.start} to {x.end}, {halls[x.hall].name}. {count(saved, "person has", "people have")} it saved, and there are {halls[x.hall].seats} seats.</p>
      {!x.cancelled && !x.reserve && saved > halls[x.hall].seats && <div className="mt-5 rounded-[9px] border border-(--mint) p-5 sm:p-6"><p className="font-semibold">About {saved - halls[x.hall].seats} people would be turned away.</p>{bigger.length ? <><p className="mt-1">{list(bigger.map((h) => halls[h].name))} {bigger.length > 1 ? "are" : "is"} free at this time and big enough.</p><div className="mt-3 flex flex-wrap gap-2">{bigger.map((h) => <button key={h} type="button" className="btn small" onClick={() => { setNext({ ...next, hall: h }); setReason("More people saved this than the room could hold."); }}>Try {halls[h].name}</button>)}</div></> : <><p className="mt-1">Nothing bigger is free at this time. {ideas.length ? "These would work:" : "Try another day below."}</p><div className="mt-3 grid gap-2">{ideas.map((i) => <button key={i.slot.hall + i.slot.start} type="button" className="choice text-left" onClick={() => { setNext(i.slot); setReason("More people saved this than the room could hold."); }}><span><span className="block font-semibold">{halls[i.slot.hall].name}, {i.slot.start} to {i.slot.end}</span><span className="text-sm muted">{i.clash ? `Overlaps with another saved session for ${count(i.clash, "person", "people")}` : "Overlaps with nobody's plans"}</span></span></button>)}</div></>}</div>}
      {!x.cancelled && <button type="button" className="btn quiet small mt-5" onClick={() => update((y) => setFull(y, as("Door team"), x.id, !x.full))}>{x.full ? "Let people in again" : "Mark as full at the door"}</button>}
      <h3 className="h3 mt-9">{x.cancelled ? "Put it back on" : "Change it"}</h3>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <Field label="Day" options={dayIds.map((d) => [String(d), days[d].long] as [string, string])} value={String(next.day)} onChange={(e) => setNext({ ...next, day: Number(e.target.value) as Day })} />
        <Field label="Room" options={(Object.keys(halls) as HallId[]).map((h) => [h, `${halls[h].name}, ${halls[h].seats} seats`] as [string, string])} value={next.hall} onChange={(e) => setNext({ ...next, hall: e.target.value as HallId })} />
        <Field label="Starts" type="time" step={300} value={next.start} onChange={(e) => setNext({ ...next, start: e.target.value })} />
        <Field label="Ends" type="time" step={300} value={next.end} onChange={(e) => setNext({ ...next, end: e.target.value })} />
      </div>
      <fieldset className="mt-5"><legend className="font-semibold">Speakers</legend><div className="mt-2 flex flex-wrap gap-2">{next.speakers.map((w) => <button key={w} type="button" className="btn quiet small" onClick={() => setNext({ ...next, speakers: next.speakers.filter((y) => y !== w) })}>{s.speakers.find((p) => p.id === w)?.name}<span aria-hidden="true">×</span><span className="sr-only">, remove</span></button>)}{!next.speakers.length && <p className="muted">Nobody yet</p>}</div><Field className="mt-3" label="Add a speaker" options={[["", "Choose someone"], ...s.speakers.filter((p) => !next.speakers.includes(p.id)).map((p) => [p.id, p.name] as [string, string])]} value="" onChange={(e) => e.target.value && setNext({ ...next, speakers: [...next.speakers, e.target.value] })} /></fieldset>
      <div aria-live="polite" className="mt-7">
        {(!same || x.cancelled) && <div className="panel p-5"><h4 className="font-semibold">Before you send this</h4><ul className="mt-2 grid gap-1.5">{issues.map((p) => <li key={p.text} className={p.stop ? "error" : ""}>{p.stop ? "Can't be done: " : "Worth knowing: "}{p.text}.</li>)}<li>{count(hit.people.length, "person", "people")} will get one message{hit.clash.length > 0 && `. For ${hit.clash.length} of them it now overlaps with something else they saved, and their portal will help them choose`}.</li></ul></div>}
      </div>
      <Field className="mt-6" label="Why is it changing?" hint="Everyone who saved it reads this, so keep it kind and clear" area value={reason} onChange={(e) => setReason(e.target.value)} />
      {wrong && <p role="alert" className="error mt-3">{wrong}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="btn" disabled={(same && !x.cancelled) || stop} onClick={() => send({ ...next, cancelled: undefined }, reason)}>{x.cancelled ? "Put it back and tell people" : "Change it and tell people"}</button>
        {!x.cancelled && <button type="button" className="btn quiet" onClick={() => { if (!reason.trim()) return setWrong("Add a reason first. People who planned their day around this deserve one."); send({ ...slotOf(x), cancelled: true }, reason); }}>Cancel this session</button>}
      </div>
      {!x.cancelled && swap.length > 0 && <p className="mt-3 text-sm muted">If you cancel, people are offered {list(swap.map((y) => `“${y.title}”`))} at the same time.</p>}
      {history.length > 0 && <><h3 className="h3 mt-10">History</h3><ul className="mt-3 border-b border-edge">{history.map((c) => <li key={c.id} className="border-t border-edge py-3"><ChangeNote id={c.id} /><p className="text-sm muted">{c.by}, {when(c.at)}. {count(c.told, "person", "people")} told.</p></li>)}</ul></>}
    </Drawer>
  );
}

/* ---------- Speakers and partners ---------- */

export function PeopleDesk() {
  const ready = useReady(), s = useSummit();
  const [open, setOpen] = useState(""), [text, setText] = useState(""), [said, setSaid] = useState("");
  if (!ready) return <Wait />;
  const late = s.speakers.filter((p) => !p.done.includes("slides")), p = s.speakers.find((x) => x.id === open);
  const tasks = [["bio", "Biography"], ["headshot", "Photo"], ["slides", "Slides"], ["needs", "Stage needs"]] as const;
  return (
    <>
      <Title aside={late.length > 0 && <div className="text-right"><button type="button" className="btn small" onClick={() => { update((x) => remindSpeakers(x, as(team_))); setSaid(`Reminder sent to ${count(late.length, "speaker")}.`); }}>Remind {late.length} about slides</button><p role="status" className="mt-1 text-sm">{said}</p></div>}>Speakers and partners</Title>
      <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Speakers"><table className="min-w-[46rem]"><caption className="sr-only">What each speaker has sent</caption><thead><tr><th scope="col">Speaker</th>{tasks.map(([t, n]) => <th key={t} scope="col">{n}</th>)}<th scope="col">Messages</th></tr></thead><tbody>{s.speakers.map((x) => <tr key={x.id}><th scope="row" className="font-semibold">{x.name}<span className="block text-sm font-normal muted">{x.org}</span></th>{tasks.map(([t]) => <td key={t}>{x.done.includes(t) ? <span className="muted">Received</span> : <span className="tag">Missing</span>}</td>)}<td><button type="button" className="link min-h-11 -my-2" onClick={() => { setText(""); setOpen(x.id); }}>{x.notes.length ? `Read ${x.notes.length}` : "Write"}<span className="sr-only"> to {x.name}</span></button></td></tr>)}</tbody></table></div>
      <h2 className="h3 mb-4 mt-14">Sponsors and exhibitors</h2>
      <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Sponsors and exhibitors"><table className="min-w-[46rem]"><caption className="sr-only">Sponsors and exhibitors</caption><thead><tr>{["Company", "Where", "Places used", "Setting up", "Code"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{s.companies.map((c) => { const n = team(s, c.id).length; return <tr key={c.id}><th scope="row" className="font-semibold">{c.name}</th><td>{c.stand ? `Stand ${c.stand}` : `${c.tier} sponsor`}</td><td>{n} of {c.places}{n >= c.places && <span className="tag ml-2">Full</span>}</td><td className="muted">{c.setup ?? "No stand"}</td><td className="time">{c.code}</td></tr>; })}</tbody></table></div>
      {p && <Drawer title={p.name} close={() => setOpen("")}><p className="muted">{p.role}, {p.org}. Arrives {p.arrives}, {p.stay}.</p>{p.needs && <p className="mt-3"><strong>Stage needs:</strong> {p.needs}</p>}<ul className="mt-6 grid gap-3">{p.notes.map((m, i) => <li key={i} className={`max-w-[88%] rounded-lg p-4 ${m.from === p.name ? "bg-slab" : "ml-auto bg-frost text-night"}`}><p>{m.text}</p><p className="mt-1 text-sm opacity-80">{m.from}, {when(m.at)}</p></li>)}</ul><form className="mt-6" onSubmit={(e) => { e.preventDefault(); update((x) => message(x, as(team_), p.id, text)); setText(""); }}><Field label={`Write to ${p.name}`} area value={text} onChange={(e) => setText(e.target.value)} /><button className="btn small mt-3" disabled={!text.trim()}>Send</button></form></Drawer>}
    </>
  );
}

/* ---------- Messages ---------- */

export function MessagesDesk() {
  const ready = useReady(), s = useSummit();
  const [title, setTitle] = useState(""), [text, setText] = useState(""), [urgent, setUrgent] = useState(false), [sure, setSure] = useState(false), [said, setSaid] = useState("");
  if (!ready) return <Wait />;
  const n = everyone(s).filter((p) => p.status === "confirmed").length;
  return (
    <>
      <Title>Messages</Title>
      <div className="grid gap-12 xl:grid-cols-2">
        <section aria-labelledby="new"><h2 id="new" className="h3">Send an announcement</h2><p className="mt-1 muted">For things everybody needs to know. Session changes send their own messages, only to the people they affect.</p>
          <form className="mt-5 grid gap-5" onSubmit={(e) => { e.preventDefault(); if (!title.trim() || !text.trim()) return setSaid("Write a heading and a message first."); if (!sure) { setSaid(""); return setSure(true); } const r = attempt((x) => publish(x, as(team_), title, text, urgent)); setSure(false); if (r.ok) { setTitle(""); setText(""); setUrgent(false); setSaid("Sent."); } else setSaid(`${r.why}.`); }}>
            <Field label="Heading" maxLength={70} value={title} onChange={(e) => { setTitle(e.target.value); setSure(false); }} /><Field label="Message" area maxLength={280} value={text} onChange={(e) => { setText(e.target.value); setSure(false); }} />
            <label className="choice"><input type="checkbox" checked={urgent} onChange={(e) => { setUrgent(e.target.checked); setSure(false); }} /><span><span className="block font-semibold">This is urgent</span><span className="text-sm muted">It also appears across the top of the website</span></span></label>
            <div className="flex flex-wrap items-center gap-3"><button className="btn">{sure ? `Yes, send it to ${n.toLocaleString("en-GB")} people` : "Send"}</button>{sure && <button type="button" className="btn quiet" onClick={() => setSure(false)}>Not yet</button>}<span role="status">{said}</span></div>
          </form>
          <h3 className="h3 mt-10">On the site now</h3><ul className="mt-3 border-b border-edge">{s.notices.map((x) => <li key={x.id} className="flex items-start justify-between gap-4 border-t border-edge py-3"><div><p className="font-semibold">{x.title}{x.urgent && <span className="tag ml-2">Urgent</span>}</p><p>{x.text}</p></div><button type="button" className="link min-h-11 shrink-0" onClick={() => update((y) => ({ ...y, notices: y.notices.filter((z) => z.id !== x.id) }))}>Take down<span className="sr-only"> {x.title}</span></button></li>)}</ul>
        </section>
        <section aria-labelledby="sent"><h2 id="sent" className="h3">Sent by the summit</h2><p className="mt-1 muted">Every message the summit has sent, newest first.</p><ul className="mt-5 border-b border-edge">{s.outbox.map((m) => <li key={m.id} className="border-t border-edge py-4"><p className="font-semibold">{m.subject}</p><p className="text-sm muted">To {m.to}, {when(m.at)}</p><p className="mt-1">{m.body}</p></li>)}{!s.outbox.length && <li className="border-t border-edge py-4 muted">Nothing yet. Move a session and see who hears about it.</li>}</ul></section>
      </div>
    </>
  );
}

/* ---------- Reports ---------- */

export function Reports() {
  const ready = useReady(), s = useSummit(), clock = useClock();
  if (!ready) return <Wait />;
  const all = everyone(s).filter((p) => p.status === "confirmed"), n = interest(s);
  const done = (d: Day) => clock.over || (clock.day !== null && d <= clock.day);
  const rated = all.filter((p) => p.rated || p.comment);
  const score = (id: string) => { const r = all.flatMap((p) => p.rated?.[id] ?? []); return r.length ? `${(r.reduce((a, b) => a + b, 0) / r.length).toFixed(1)} from ${r.length}` : "No ratings yet"; };
  const ready_ = clock.over ? all.filter(earned) : [];
  const files: [string, string, unknown[][]][] = [
    ["Attendance", "attendance.csv", [["Name", "Type", ...dayIds.map((d) => days[d].short)], ...all.map((p) => [p.name, types[p.type].name, ...dayIds.map((d) => (!p.days.includes(d) ? "Not booked" : !done(d) ? "" : p.came.includes(d) ? "Here" : "Missed"))])]],
    ["Sessions", "sessions.csv", [["Day", "Start", "End", "Room", "Session", "Speakers", "Saved", "Seats", "Status"], ...[...s.sessions].sort(inOrder).map((x) => [days[x.day].short, x.start, x.end, halls[x.hall].name, x.title, names(s, x.speakers), n[x.id] ?? 0, halls[x.hall].seats, x.cancelled ? "Cancelled" : "On"])]],
    ["Programme changes", "changes.csv", [["When", "Who", "Session", "Change", "Reason", "People told"], ...s.changes.map((c) => [when(c.at), c.by, s.sessions.find((x) => x.id === c.session)?.title, describe(s, c).join(". "), c.reason, c.told])]],
    ["Certificates", "certificates.csv", [["Name", "Email", "Days here"], ...ready_.map((p) => [p.name, p.email, p.came.length])]],
  ];
  return (
    <>
      <Title>Reports</Title>
      <section aria-labelledby="come"><h2 id="come" className="h3">Attendance</h2><ul className="mt-4 grid gap-4 md:grid-cols-3">{dayIds.map((d) => { const due = all.filter((p) => p.days.includes(d)), here = due.filter((p) => p.came.includes(d)).length; return <li key={d} className="panel p-6"><p className="font-semibold">{days[d].long}</p>{done(d) ? <><p className="time my-2 text-4xl">{here.toLocaleString("en-GB")}</p><Bar value={here} of={due.length} /><p className="mt-2 text-sm muted">of {due.length.toLocaleString("en-GB")} expected</p></> : <p className="mt-2 muted">{due.length.toLocaleString("en-GB")} expected</p>}</li>; })}</ul></section>
      <section className="mt-12" aria-labelledby="themes-r"><h2 id="themes-r" className="h3">What people plan to see</h2><ul className="mt-4 grid max-w-3xl gap-4">{(Object.keys(themes) as ThemeId[]).map((t) => { const v = s.sessions.filter((x) => x.theme === t).reduce((a, x) => a + (n[x.id] ?? 0), 0), top = Math.max(...(Object.keys(themes) as ThemeId[]).map((u) => s.sessions.filter((x) => x.theme === u).reduce((a, x) => a + (n[x.id] ?? 0), 0))); return <li key={t}><p className="mb-1 flex justify-between"><span>{themes[t].name}</span><span className="time">{v.toLocaleString("en-GB")} saves</span></p><Bar value={v} of={top} colour={themes[t].colour} /></li>; })}</ul></section>
      <section className="mt-12" aria-labelledby="fb"><h2 id="fb" className="h3">Feedback</h2>{rated.length ? <><ul className="mt-3 max-w-3xl border-b border-edge">{s.sessions.filter((x) => all.some((p) => p.rated?.[x.id])).map((x) => <li key={x.id} className="flex justify-between gap-6 border-t border-edge py-3"><span>{x.title}</span><span className="time shrink-0">{score(x.id)}</span></li>)}</ul>{rated.filter((p) => p.comment).map((p) => <blockquote key={p.id} className="panel mt-4 max-w-3xl p-5">{p.comment}<footer className="mt-1 text-sm muted">{p.name}</footer></blockquote>)}</> : <p className="mt-2 muted">Nobody has left feedback yet. Ratings appear here as people send them.</p>}</section>
      <section className="mt-12" aria-labelledby="files"><h2 id="files" className="h3">Spreadsheets</h2><ul className="mt-3 max-w-3xl border-b border-edge">{files.map(([name, file, rows]) => <li key={file} className="flex items-center justify-between gap-4 border-t border-edge py-3"><span>{name} <span className="muted">({count(rows.length - 1, "row")})</span></span><button type="button" className="btn quiet small" onClick={() => download(file, "text/csv", csv(rows))}>Download<span className="sr-only"> {name}</span></button></li>)}</ul></section>
      <section className="mt-12 scroll-mt-6" id="log" aria-labelledby="log-t"><h2 id="log-t" className="h3">Full record</h2><p className="mt-1 muted">What changed, who did it and when.</p><ul className="mt-3 max-w-4xl border-b border-edge">{s.log.toReversed().slice(0, 80).map((e) => <li key={e.id} className="grid gap-x-6 border-t border-edge py-3 sm:grid-cols-[8rem_1fr]"><span className="time muted">{when(e.at)}</span><span>{e.what} <span className="text-sm muted">{e.who}</span></span></li>)}</ul></section>
    </>
  );
}
