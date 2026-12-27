"use client";
import { ArrowLeft, ArrowRight, CalendarDays, DoorOpen, Gem, Handshake, MegaphoneOff, MessagesSquare, Mic, Newspaper, Presentation, Store, Ticket, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { count, inOrder, taken } from "./logic";
import { days, halls, themes, typeIds, types, venue, type Day, type PersonType, type ThemeId } from "./model";
import { useSummit } from "./store";
import { ChangeNote, DayBar, Face, names, Theme, tint } from "./ui";
import { when } from "./format";

/** An icon with the small mint diamond every icon on the site carries. */
const Ico = ({ of: Of }: { of: typeof Ticket }) => <span className="ico-wrap"><Of className="ico" aria-hidden="true" /></span>;

const promises: [typeof Ticket, string, string][] = [
  [MegaphoneOff, "No pitches", "Partners pay for the summit. They don't choose the speakers, and nobody sells from the stage."],
  [MessagesSquare, "Time for the room", "Every talk leaves a third of its slot for questions, including the awkward ones."],
  [Ticket, "Free to attend", "Fifteen partners cover the cost, so 1,500 people can come for nothing."],
];
export function Promises() {
  return (
    <ul className="cards mt-12 text-left sm:grid-cols-3 lg:mt-14">
      {promises.map(([icon, a, b]) => <li key={a} className="card rise p-6 lg:p-7"><Ico of={icon} /><h3 className="h3 mt-10 lg:mt-14">{a}</h3><p className="mt-2 text-[0.95rem] muted">{b}</p></li>)}
    </ul>
  );
}

/** The four themes, one at a time: what it's about, who opens it, and the first sessions to look at. */
export function ThemeTabs() {
  const s = useSummit();
  const ids = Object.keys(themes) as ThemeId[];
  const [t, setT] = useState<ThemeId>(ids[0]);
  const here = s.sessions.filter((x) => x.theme === t && !x.cancelled).sort((a, b) => Number(b.format === "Keynote") - Number(a.format === "Keynote") || inOrder(a, b));
  const lead = here[0], who = lead && s.speakers.find((p) => p.id === lead.speakers[0]);
  return (
    <div className="mx-auto mt-10 max-w-5xl lg:mt-12">
      <div role="group" aria-label="Theme" className="segs overflow-x-auto! [scrollbar-width:none]">
        {ids.map((id) => <button key={id} type="button" aria-pressed={t === id} onClick={() => setT(id)} className="seg min-h-12! grow px-5!">{themes[id].name}</button>)}
      </div>
      <div className="pale card mt-[3px] grid overflow-hidden md:grid-cols-[1.25fr_1fr]" aria-live="polite" style={tint(t)}>
        <div key={t} className="swap flex flex-col p-6 sm:p-8">
          <p><span className="tag hue">{count(here.length, "session")}</span></p>
          <h3 className="h2 mt-4">{themes[t].name}</h3>
          <p className="mt-3 max-w-md muted">{themes[t].about}</p>
          <ul className="mt-7 border-b border-(--line)">
            {here.slice(0, 3).map((x) => <li key={x.id} className="border-t border-(--line)"><Link href={`/nexus/programme/${x.id}`} className="group grid grid-cols-[5.5rem_1fr] gap-x-3 py-3 text-[0.95rem]"><span className="time muted">{days[x.day].short.split(" ")[0]} {x.start}</span><span className="font-medium group-hover:underline">{x.title}</span></Link></li>)}
          </ul>
          <Link href={`/nexus/programme?theme=${t}`} className="more mt-auto pt-5">See every session</Link>
        </div>
        {who && lead && (
          <Link key={`${t}-who`} href={`/nexus/speakers/${who.id}`} className="swap group relative block min-h-72 overflow-hidden border-(--line) max-md:border-t md:border-l">
            <Face who={who} live sizes="(min-width: 48rem) 420px, 100vw" className="absolute inset-0 h-full! rounded-none!" />
            <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent p-6 pt-20 text-white"><span className="eyebrow text-white/80!">{lead.format === "Keynote" ? "Opening keynote" : lead.format}</span><span className="mt-1 block text-lg font-medium leading-snug group-hover:underline">{who.name}</span><span className="block text-sm text-white/80">{who.role}, {who.org}</span></span>
          </Link>
        )}
      </div>
    </div>
  );
}

/** From signing up to the slides afterwards, drawn as a V: down to the summit, and back up again. */
const K = 0.34, H = 56, G = 4, TOP = 190, WIRE = 166;
const lean = (x: number, row: number, w: number) => { const y = TOP + row * (H + G); return [[x, y], [x + w, y], [x + w + K * H, y + H], [x + K * H, y + H]]; };
const flip = (pts: number[][]) => pts.map(([x, y]) => [1000 - x, y]);
const at = (row: number) => 172 + row * K * (H + G);
const floor = TOP + 3 * (H + G);
type Step = { name: string; text: string; href: string; go: string; pts: number[][]; side: -1 | 0 | 1 };
const steps: Step[] = [
  { name: "Register", text: "Tell us how you're coming and we only ask what we need. Most people are confirmed straight away.", href: "/nexus/register", go: "Register", pts: lean(0, 0, 168), side: -1 },
  { name: "Plan your days", text: "Save the sessions you want. If two of them overlap, we point it out and suggest something else.", href: "/nexus/programme", go: "See the programme", pts: lean(at(0), 0, 196), side: -1 },
  { name: "Pass on your phone", text: "Your pass lives in My summit. Open it once and it works at the door, with or without a signal.", href: "/nexus/me", go: "Open My summit", pts: lean(at(1), 1, 196), side: -1 },
  { name: "Find your way", text: "Walk the building before you travel: every room, the step-free routes and what's on in each.", href: "/nexus/visit", go: "Explore the venue", pts: lean(at(2), 2, 196), side: -1 },
  { name: "Three days in London", text: "12 to 14 October at Albion Dock Halls. 36 sessions in five rooms, and coffee from 08:30.", href: "/nexus/programme", go: "See the programme", pts: [[at(3), floor], [1000 - at(3), floor], [1000 - at(3) - K * H, floor + H], [at(3) + K * H, floor + H]], side: 0 },
  { name: "If something moves", text: "Speakers get ill and rooms fill up. If a session you saved changes, you're told what moved and why.", href: "/nexus/programme#updates", go: "Programme updates", pts: flip(lean(at(2), 2, 196)), side: 1 },
  { name: "Tell us how it went", text: "Rate the sessions you went to. It takes a minute, and it decides who we ask back.", href: "/nexus/me", go: "Open My summit", pts: flip(lean(at(1), 1, 196)), side: 1 },
  { name: "Your certificate", text: "Come for two days or more and a certificate of attendance is waiting in My summit.", href: "/nexus/me", go: "Open My summit", pts: flip(lean(at(0), 0, 196)), side: 1 },
  { name: "Slides and notes", text: "Every speaker's slides, as soon as they share them, beside the sessions you saved.", href: "/nexus/me", go: "Open My summit", pts: flip(lean(0, 0, 168)), side: 1 },
];
export function Journey() {
  const [n, setN] = useState(1);
  const step = steps[n];
  // The wire runs from the chosen step, along the slant, to the card that explains it.
  const [ax, ay] = step.side === 0 ? [500, floor] : step.pts[1];
  const wire = step.side === 0 ? `M500 ${floor}V146` : `M${ax} ${ay}L${ax - step.side * -1 * K * (ay - WIRE)} ${WIRE}H500V146`;
  const card = (
    <div key={n} className="swap flex h-full flex-col p-5 lg:p-6">
      <p className="eyebrow"><span className="num">{String(n + 1).padStart(2, "0")}</span>{step.name}</p>
      <p className="mt-3 text-[0.95rem] leading-snug">{step.text}</p>
      <Link href={step.href} className="more mt-auto min-h-0! pt-3">{step.go}</Link>
    </div>
  );
  return (
    <div>
      <div className="mt-7 flex items-center justify-center gap-3">
        <button type="button" aria-label="Previous step" className="icon-btn" onClick={() => setN((n + steps.length - 1) % steps.length)}><ArrowLeft className="size-4" aria-hidden="true" /></button>
        <p className="time w-14 text-center text-sm muted" aria-live="polite"><span className="sr-only">Step </span>{n + 1}<span aria-hidden="true">–</span><span className="sr-only"> of </span>{steps.length}</p>
        <button type="button" aria-label="Next step" className="icon-btn" onClick={() => setN((n + 1) % steps.length)}><ArrowRight className="size-4" aria-hidden="true" /></button>
      </div>
      <div className="vee mt-8 max-lg:hidden">
        <svg viewBox="0 0 1000 430" aria-hidden="true">
          <defs><linearGradient id="vee-on" x1="0" x2="1"><stop stopColor="#0f5f4a" stopOpacity=".9" /><stop offset="1" stopColor="#1fb98a" stopOpacity=".55" /></linearGradient></defs>
          {steps.map((x, i) => {
            const cx = x.pts.reduce((a, q) => a + q[0], 0) / 4, cy = x.pts.reduce((a, q) => a + q[1], 0) / 4;
            return <g key={x.name} className={`cell ${i === n ? "on" : ""} ${x.side === 1 ? "later" : ""}`} onClick={() => setN(i)}><polygon points={x.pts.map((q) => q.join(",")).join(" ")} /><text x={cx} y={cy}>{x.name}</text></g>;
          })}
          <path key={n} className="wire" pathLength="1" d={wire} /><rect x={ax - 3.5} y={ay - 3.5} width="7" height="7" fill="#4fe6b0" transform={`rotate(45 ${ax} ${ay})`} />
        </svg>
        <div className="vee-card card" aria-live="polite">{card}</div>
      </div>
      <div className="mt-6 lg:hidden">
        <div className="card min-h-44" aria-live="polite">{card}</div>
        <ol className="cards mt-[3px] grid-cols-2">
          {steps.map((x, i) => <li key={x.name} className={i === 4 ? "col-span-2" : ""}><button type="button" aria-pressed={i === n} onClick={() => setN(i)} className="card w-full flex-row! items-center gap-3 px-3 py-3 text-left text-sm aria-pressed:border-(--mint)! aria-pressed:bg-[#0f3a2e]!"><span className="time text-xs muted">{String(i + 1).padStart(2, "0")}</span>{x.name}</button></li>)}
        </ol>
      </div>
    </div>
  );
}

/** The summit in four numbers, counted from the programme itself. */
export function Facts() {
  const s = useSummit();
  const places = typeIds.reduce((n, t) => n + s.places[t], 0);
  const facts: [typeof Ticket, string, string][] = [
    [CalendarDays, count(s.sessions.filter((x) => !x.cancelled).length, "session"), "Keynotes, talks, panels and hands-on workshops"],
    [Presentation, count(s.speakers.length, "speaker"), "Auditors, engineers, planners, nurses and one historian"],
    [DoorOpen, count(Object.keys(halls).length, "room"), "On two floors, every one of them step-free"],
    [Users, `${places.toLocaleString("en-GB")} places`, "Free to attend, and gone when they're gone"],
  ];
  return (
    <div className="card grid overflow-hidden lg:grid-cols-[1.25fr_1fr]">
      <div className="flex flex-col items-start p-7 sm:p-10">
        <p className="eyebrow"><CalendarDays aria-hidden="true" />12–14 October 2027</p>
        <h2 id="numbers" className="h2 mt-4">Three days, <span className="hl">one building</span></h2>
        <p className="mt-4 max-w-md muted">Everything happens at {venue.name}, on the water at Royal Docks. Nothing is more than a two-minute walk from anything else.</p>
        <Link href="/nexus/programme" className="btn mt-10 lg:mt-auto">View the programme</Link>
      </div>
      <dl className="grid grid-cols-2 border-(--line) max-lg:border-t lg:border-l">
        {facts.map(([icon, n, what], i) => <div key={n} className={`flex flex-col p-5 sm:p-6 ${i % 2 ? "border-l border-(--line)" : ""} ${i > 1 ? "border-t border-(--line)" : ""}`}><dt className="flex flex-col text-xl leading-tight tracking-[-0.02em] sm:text-[1.4rem]"><Ico of={icon} /><span className="mt-8 sm:mt-12">{n}</span></dt><dd className="mt-1.5 text-sm leading-snug muted">{what}</dd></div>)}
      </dl>
    </div>
  );
}

/** One day at a time: what most people are coming for, and who's on stage. */
export function DayBoard() {
  const s = useSummit();
  const [d, setD] = useState<Day>(1);
  const today = s.sessions.filter((x) => x.day === d && !x.cancelled);
  const top = today.filter((x) => !x.reserve).sort((a, b) => Number(b.format === "Keynote") - Number(a.format === "Keynote") || inOrder(a, b)).slice(0, 4).sort(inOrder);
  const faces = [...new Set(today.sort(inOrder).flatMap((x) => x.speakers))].map((id) => s.speakers.find((p) => p.id === id)!).filter((p) => p && (p.photo || p.done.includes("headshot"))).slice(0, 4);
  return (
    <>
      <DayBar day={d} set={setD} />
      <div className="mt-12 lg:mt-16">
        <p className="eyebrow"><span className="num">01</span>Highlights</p>
        <h2 id="days" className="h2 mt-3">What most people are coming for</h2>
        <ul key={d} className="cards swap mt-7 sm:grid-cols-2 lg:grid-cols-4">
          {top.map((x) => (
            <li key={x.id} className="card p-5" style={tint(x.theme)}>
              <p className="time text-2xl tracking-[-0.03em]">{x.start}</p>
              <p className="eyebrow mt-1">{halls[x.hall].name}</p>
              <h3 className="mt-8 font-medium leading-snug lg:mt-12"><Link href={`/nexus/programme/${x.id}`} className="cover hover:underline">{x.title}</Link></h3>
              <p className="mt-1.5 text-sm muted">{names(s, x.speakers)}</p>
              <p className="mt-4 flex flex-wrap gap-1.5 pt-1"><span className="tag soft">{x.format}</span><Theme id={x.theme} /></p>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-14 lg:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div><p className="eyebrow"><span className="num">02</span>Speakers</p><h2 className="h2 mt-3">On stage that day</h2></div>
          <Link href="/nexus/speakers" className="btn quiet">View all speakers</Link>
        </div>
        <ul key={d} className="dark cards swap mt-7 grid-cols-2 lg:grid-cols-4">
          {faces.map((p) => (
            <li key={p.id} className="card overflow-hidden" style={tint(p.theme)}>
              <div className="frame m-[5px] rounded-[6px]!"><Face who={p} sizes="(min-width: 64rem) 300px, 45vw" className="aspect-[5/4]! rounded-none!" /></div>
              <div className="flex grow flex-col p-4 pt-3 sm:p-5 sm:pt-4">
                <p><Theme id={p.theme} /></p>
                <h3 className="mt-3 font-medium leading-snug"><Link href={`/nexus/speakers/${p.id}`} className="cover">{p.name}</Link></h3>
                <p className="mt-1 text-sm leading-snug muted max-sm:hidden">{p.role}, {p.org}</p>
                <span className="more mt-auto pt-2 max-sm:text-sm">Read more</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

const typeIcons: Record<PersonType, typeof Ticket> = { general: UserRound, vip: Gem, speaker: Mic, sponsor: Handshake, exhibitor: Store, media: Newspaper };
/** Six ways to come, each with its own door. */
export function Ways() {
  const s = useSummit();
  return (
    <ul className="cards mt-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
      {typeIds.map((t) => {
        const rule = s.rules[t], left = Math.max(0, s.places[t] - taken(s, t));
        return (
          <li key={t} className="pale card overflow-hidden">
            {t === "general" && <p className="eyebrow py-2 text-center text-[#06231b]!" style={{ background: "var(--grad)" }}>Most people</p>}
            <div className="flex grow flex-col p-6">
              <Ico of={typeIcons[t]} />
              <h3 className="mt-6 text-xl tracking-[-0.02em]">{types[t].name}</h3>
              <p className="mt-1.5 text-[0.95rem] muted">{types[t].who}</p>
              <p className="mt-8 text-[1.6rem] leading-none tracking-[-0.03em]">{rule === "open" ? "Open now" : rule === "approval" ? "By request" : "With a code"}</p>
              <p className="mt-2 text-sm muted">{rule === types[t].rule ? types[t].how : rule === "open" ? "Confirmed straight away while there are places" : rule === "approval" ? "Reviewed by a person" : "Needs a code"}. {count(left, "place")} left.</p><span className="h-7 shrink-0" />
              <Link href={`/nexus/register?as=${t}`} className={`btn mt-auto w-full ${t === "general" ? "" : "quiet"}`}>Register<span className="sr-only"> as {types[t].name.toLowerCase()}</span></Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function VenueFacts() {
  const facts = [
    ["Address", `${venue.name}, Royal Albert Way, ${venue.area}`],
    ["Doors", "08:30 every day. The first session starts at 09:30."],
    ["Nearest station", "Custom House, on the Elizabeth line and the DLR. Ten minutes on foot."],
    ["Access", "Step-free throughout, with hearing loops, live captions and two quiet rooms."],
  ];
  return <dl className="card">{facts.map(([a, b], i) => <div key={a} className={`grid gap-x-8 gap-y-1 px-5 py-4 sm:grid-cols-[9rem_1fr] sm:px-6 ${i ? "border-t border-(--line)" : ""}`}><dt className="eyebrow pt-0.5">{a}</dt><dd>{b}</dd></div>)}</dl>;
}

export function Supporters() {
  const s = useSummit();
  const sponsors = s.companies.filter((c) => c.kind === "sponsor");
  return (
    <ul className="cards sm:grid-cols-2 lg:grid-cols-5">
      {sponsors.map((c) => (
        <li key={c.id}>
          <Link href={`/nexus/partners#${c.id}`} className="card group min-h-36 justify-between gap-6 p-5">
            <span className="eyebrow">{c.tier} sponsor</span>
            <span className="text-xl font-medium leading-tight tracking-[-0.03em] text-ash transition-colors group-hover:text-frost">{c.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The programme will change. Saying so, and showing how, is better than hoping nobody notices. */
export function LatestChanges() {
  const s = useSummit();
  const last = s.changes.slice(-4).toReversed();
  if (!last.length) return null;
  return (
    <section className="border-t border-edge" aria-labelledby="updates">
      <div className="page gap-y grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.6fr]">
        <div><h2 id="updates" className="h2">Programme updates</h2><p className="mt-5 max-w-sm muted">Speakers get ill and rooms fill up. When a session moves, it&apos;s listed here, and everyone who saved it is told straight away.</p></div>
        <ul className="border-b border-edge">
          {last.map((c) => { const x = s.sessions.find((y) => y.id === c.session)!; return <li key={c.id} className="grid gap-x-8 gap-y-1 border-t border-edge py-5 sm:grid-cols-[9rem_1fr]"><p className="time pt-0.5 text-[0.95rem] muted">{when(c.at)}</p><div><Link href={`/nexus/programme/${x.id}`} className="h3 hover:underline">{x.title}</Link><div className="mt-1.5 muted"><ChangeNote id={c.id} /></div></div></li>; })}
        </ul>
      </div>
    </section>
  );
}

export function Partners() {
  const s = useSummit();
  const sponsors = s.companies.filter((c) => c.kind === "sponsor"), stands = s.companies.filter((c) => c.kind === "exhibitor");
  return (
    <div className="page pb-28">
      <h2 className="eyebrow mb-6 border-t border-edge pt-6">Sponsors</h2>
      <ul className="grid gap-4 md:grid-cols-6">
        {sponsors.map((c) => (
          <li key={c.id} id={c.id} className={`panel flex min-w-0 scroll-mt-28 flex-col justify-between gap-14 p-7 target:border-frost sm:p-9 ${c.tier === "Lead" ? "md:col-span-6" : "md:col-span-3"}`} style={tint(c.theme)}>
            <div className="flex items-start justify-between gap-4 max-[24rem]:flex-col max-[24rem]:gap-2">{c.logo ? <CompanyLogo src={c.logo} name={c.name} /> : <h3 className={`${c.tier === "Lead" ? "text-[clamp(2.2rem,4.5vw,3.6rem)]!" : "text-[clamp(1.9rem,3.4vw,2.8rem)]!"} font-normal! leading-none! tracking-[-0.04em]!`}>{c.name}</h3>}<p className="eyebrow shrink-0 pt-1">{c.tier} sponsor</p></div>
            <div><p className="h3">{c.line}</p><p className="mt-2 max-w-xl muted">{c.about}</p><p className="key mt-5 text-sm muted">{themes[c.theme].name}</p></div>
          </li>
        ))}
      </ul>
      <div className="mt-24 grid gap-x-16 gap-y-6 border-t border-edge pt-6 lg:grid-cols-[1fr_2fr]">
        <div><h2 className="eyebrow">Exhibition</h2><p className="mt-5 max-w-sm muted">Ten stands on the ground floor, open from 09:00 to 17:00 every day. Exhibitors only keep your details if you&apos;ve said they can.</p></div>
        <ul className="border-b border-edge">
          {stands.map((c) => <li key={c.id} id={c.id} className="grid scroll-mt-28 grid-cols-[3.5rem_minmax(0,1fr)_auto] items-start gap-x-5 border-t border-edge py-5 target:bg-slab" style={tint(c.theme)}><p className="time pt-1 muted">{c.stand}</p><div><h3 className="h3">{c.name}</h3><p className="mt-0.5">{c.line}</p><p className="mt-1 muted">{c.about}</p></div>{c.logo && <CompanyLogo src={c.logo} name="" />}</li>)}
        </ul>
      </div>
      <p className="mt-12 muted">Is this your company? <Link href="/nexus/partner" className="link text-frost">Open the partner portal</Link></p>
    </div>
  );
}
export function CompanyLogo({ src, name }: { src: string; name: string }) {
  // Uploaded in this browser, so there's nothing for an image service to optimise.
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="inline-block rounded-lg bg-white p-3"><img src={src} alt={name} className="h-14 max-w-48 object-contain" /></span>;
}
