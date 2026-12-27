"use client";
import Link from "next/link";
import { useState } from "react";
import { clashes, count, inOrder, instead, interest } from "./logic";
import { dayIds, days, halls, themes, type Day, type HallId, type Session, type ThemeId } from "./model";
import { plain } from "./people";
import { useClock, useDevice, useReady, useSummit } from "./store";
import { Backdrop, ChangeNote, DayBar, Face, names, SaveButton, SessionCard, SessionRow, Theme, tint, useMe } from "./ui";
import { when } from "./format";
import { FlatPlan } from "./venue-explorer";
import { placeOf } from "./venue";

export function Programme() {
  const s = useSummit(), clock = useClock(), me = useMe(), device = useDevice();
  const [picked, setDay] = useState<Day | null>(null);
  // A link from a theme on the home page arrives with that theme already chosen.
  const ready = useReady();
  const asked = ready ? new URLSearchParams(location.search).get("theme") : null;
  const [chose, setTheme] = useState<ThemeId | "" | null>(null);
  const theme: ThemeId | "" = chose ?? (asked && asked in themes ? (asked as ThemeId) : "");
  const [search, setSearch] = useState("");
  const [mine, setMine] = useState(false);
  const [rooms, setRooms] = useState(false);
  const day = picked ?? clock.day ?? 1;
  const saved = me?.saved ?? device.saved;
  const words = plain(search.trim());
  const match = (x: Session) => (!theme || x.theme === theme) && (!mine || saved.includes(x.id)) && (!words || plain(`${x.title} ${x.about} ${names(s, x.speakers)} ${halls[x.hall].name} ${x.format}`).includes(words));
  // A search looks through all three days, so nobody has to guess which one to open.
  const found = s.sessions.filter((x) => (words || x.day === day) && match(x)).sort(inOrder);
  const groups = words ? dayIds.filter((d) => found.some((x) => x.day === d)) : [day];
  const clear = () => { setTheme(""); setSearch(""); setMine(false); };
  return (
    <div className="page pb-24">
      <DayBar day={words ? null : day} set={(d) => { setDay(d); setSearch(""); }} />
      <div className="mt-[3px] grid items-start gap-[3px] lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <div className="card p-5 lg:sticky! lg:top-[5.5rem] lg:mt-12">
          <label htmlFor="find" className="eyebrow">Search all three days</label>
          <input id="find" type="search" className="input mt-2 scroll-mt-28" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Speaker, subject or room" />
          <div className="mt-6" role="group" aria-label="Show only">
            <p className="mb-1 font-medium">Choose a theme:</p>
            {(Object.keys(themes) as ThemeId[]).map((t) => <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(theme === t ? "" : t)} className="tick"><span className="key flex-row-reverse" style={tint(t)}>{themes[t].name}</span></button>)}
            <p className="mb-1 mt-5 font-medium">My picks:</p>
            <button type="button" aria-pressed={mine} onClick={() => setMine(!mine)} className="tick">Saved ({saved.length})</button>
          </div>
          <button type="button" aria-pressed={rooms} onClick={() => setRooms(!rooms)} className="link mt-4 min-h-11 text-left max-lg:hidden">{rooms ? "Show as a list" : "Show by room"}</button>
        </div>
        <div className="min-w-0">
          <p role="status" className="eyebrow flex min-h-12 flex-wrap items-center px-1">{count(found.length, "session")}{words ? " across the summit" : ` on ${days[day].long}`}{(theme || mine) && <> <button type="button" className="link ml-3" onClick={clear}>Clear the filters</button></>}</p>
          {!found.length && <div className="card p-8"><p className="text-lg">{mine && !saved.length ? "You haven't saved anything yet. Choose Save on any session and it will be waiting here." : "Nothing matches that."}</p><button type="button" className="btn mt-5 self-start" onClick={clear}>Show every session</button></div>}
          {groups.map((d) => { const here = found.filter((x) => x.day === d); return here.length ? (
            <section key={d} aria-labelledby={`day-${d}`}>
              <h2 id={`day-${d}`} className={words ? "h2 mb-4 mt-8 px-1" : "sr-only"}>{days[d].long}</h2>
              {rooms && !words && <ByRoom sessions={here} />}
              <ul className={`cards sm:grid-cols-2 xl:grid-cols-3 ${rooms && !words ? "lg:hidden" : ""}`}>{here.map((x) => <SessionCard key={x.id} session={x} />)}</ul>
            </section>) : null; })}
        </div>
      </div>
    </div>
  );
}

function ByRoom({ sessions }: { sessions: Session[] }) {
  const s = useSummit(), me = useMe(), device = useDevice();
  const saved = me?.saved ?? device.saved;
  const row = (t: string) => { const [h, m] = t.split(":").map(Number); return Math.max(0, h * 4 + m / 15 - 36) + 2; };
  const rooms = Object.keys(halls) as HallId[];
  return (
    <div className="rooms card p-4 max-lg:hidden!" style={{ gridTemplateRows: "auto repeat(33, 2.1rem)" }}>
      {rooms.map((h, n) => <h3 key={h} className="pb-3 text-base! font-semibold" style={{ gridColumn: n + 2, gridRow: 1 }}>{halls[h].name}<span className="block text-sm font-normal muted">{halls[h].seats} seats</span></h3>)}
      {Array.from({ length: 9 }, (_, n) => <p key={n} aria-hidden="true" className="time border-t border-edge text-sm muted" style={{ gridColumn: "1 / -1", gridRow: `${n * 4 + 2} / span 4` }}>{String(n + 9).padStart(2, "0")}:00</p>)}
      {sessions.map((x) => (
        <Link key={x.id} href={`/nexus/programme/${x.id}`} style={{ ...tint(x.theme), gridColumn: rooms.indexOf(x.hall) + 2, gridRow: `${row(x.start)} / ${Math.ceil(row(x.end))}` }} className={`relative z-10 my-0.5 overflow-hidden p-2.5 leading-tight hover:underline ${x.cancelled ? "rounded-[10px] border border-edge bg-slab muted" : "lit rounded-[10px]!"}`}>
          <span className="time key block text-[0.8rem] muted">{x.start} to {x.end}{saved.includes(x.id) && ", saved"}{x.cancelled && ", cancelled"}</span>
          <span className="mt-0.5 line-clamp-3 text-[0.95rem] font-semibold">{x.title}</span><span className="sr-only">, {names(s, x.speakers)}</span>
        </Link>
      ))}
    </div>
  );
}

export function SessionPage({ id }: { id: string }) {
  const s = useSummit(), me = useMe(), device = useDevice();
  const x = s.sessions.find((y) => y.id === id)!;
  const saved = me?.saved ?? device.saved;
  const history = s.changes.filter((c) => c.session === id).toReversed();
  const place = placeOf(x.hall)!;
  const n = interest(s)[id] ?? 0, seats = halls[x.hall].seats;
  const clash = saved.includes(id) ? clashes(s, saved).find((p) => p.some((y) => y.id === id))?.find((y) => y.id !== id) : undefined;
  const others = instead(s, x, saved).slice(0, 3);
  return (
    <article>
      <div className="stage -mt-(--header) pt-(--header)"><Backdrop />
      <div className="page grid gap-12 pb-20 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <Link href="/nexus/programme" className="eyebrow inline-flex min-h-11 items-center gap-2 transition-colors hover:text-frost"><span aria-hidden="true">←</span> Programme</Link>
          <div className="mt-6 flex flex-wrap items-center gap-4"><span className="tag soft">{x.format}</span><Theme id={x.theme} />{x.cancelled && <span className="tag">Cancelled</span>}{x.full && <span className="tag">Full, doors closed</span>}</div>
          <h1 className="h1 mt-5">{x.title}</h1>
          <p className="lede mt-8 max-w-2xl text-frost!">{x.about}</p>
          <h2 className="sr-only">Speakers</h2>
          <ul className="mt-12 flex flex-wrap gap-x-12 gap-y-6 border-t border-edge pt-8">
            {x.speakers.map((w) => { const p = s.speakers.find((y) => y.id === w)!; return <li key={w}><Link href={`/nexus/speakers/${w}`} className="group flex items-center gap-4"><span className="w-[4.5rem] shrink-0"><Face who={p} sizes="72px" className="rounded-full!" /></span><span><span className="block font-semibold group-hover:underline">{p.name}</span><span className="text-sm muted">{p.role}, {p.org}</span></span></Link></li>; })}
            {!x.speakers.length && <li>We&apos;re finding a new speaker for this session.</li>}
          </ul>
        </div>
        <div className="panel self-start p-6 sm:p-8 lg:sticky lg:top-24">
          <p className="time text-[2.1rem] leading-tight">{x.start} <span className="muted">to</span> {x.end}</p>
          <p className="mt-1 text-lg">{days[x.day].long}</p>
          <p className="mt-4"><strong>{halls[x.hall].name}</strong>, {halls[x.hall].level.toLowerCase()}</p>
          <p className="muted">{place.route}</p>
          <div className="my-5"><FlatPlan level={place.level} spots={[]} on={x.cancelled ? [] : [x]} chosen={x.hall} mini /></div>
          {!x.cancelled && <p className="mb-5">{x.reserve ? (n >= seats ? "Every place is taken. Join the waiting list and a freed place comes to you automatically." : `${seats - n} of ${seats} places left. A place is held in your name.`) : n > seats ? `${n} people have saved this and there are ${seats} seats. Come early, or see what else is on.` : `${count(n, "person has", "people have")} saved this. There are ${seats} seats, first come, first served.`}</p>}
          <SaveButton session={x} wide />
          {clash && <p role="status" className="hint mt-4"><strong>This overlaps with another session you saved:</strong> <Link className="link" href={`/nexus/programme/${clash.id}`}>{clash.title}</Link>, {clash.start} to {clash.end}.</p>}
        </div>
      </div>
      </div>
      {history.length > 0 && (
        <section className="page pb-20" aria-labelledby="history"><h2 id="history" className="eyebrow border-t border-edge pt-6">What&apos;s changed</h2><ul className="mt-6 max-w-3xl border-b border-edge">{history.map((c) => <li key={c.id} className="grid gap-x-8 border-t border-edge py-4 sm:grid-cols-[9rem_1fr]"><p className="time pt-0.5 text-[0.95rem] muted">{when(c.at)}</p><div><ChangeNote id={c.id} /></div></li>)}</ul></section>
      )}
      {others.length > 0 && <section className="page pb-28" aria-labelledby="same-time"><h2 id="same-time" className="eyebrow border-t border-edge pb-2 pt-6">{x.cancelled ? "What you could see instead" : "Also on at the same time"}</h2><ul className="border-b border-edge [&>li:first-child]:border-t-0">{others.map((o) => <SessionRow key={o.id} session={o} />)}</ul></section>}
    </article>
  );
}

export function SpeakerGrid({ limit }: { limit?: number }) {
  const s = useSummit();
  const all = limit ? s.speakers.slice(0, limit) : s.speakers;
  return (
    <ul className="cards grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
      {all.map((p) => (
        <li key={p.id} className="card overflow-hidden" style={tint(p.theme)}>
          <div className="frame m-[5px] rounded-[6px]!"><Face who={p} sizes="(min-width: 64rem) 22vw, (min-width: 40rem) 30vw, 45vw" className="aspect-[5/4]! rounded-none!" /></div>
          <div className="flex grow flex-col p-4 pt-3 sm:p-5 sm:pt-4">
            <p><Theme id={p.theme} /></p>
            <h2 className="mt-3 text-base! font-medium! leading-snug! tracking-normal!"><Link href={`/nexus/speakers/${p.id}`} className="cover">{p.name}</Link></h2>
            <p className="mt-1 text-sm leading-snug muted">{p.role}, {p.org}</p>
            <span className="more mt-auto pt-2">Read more</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
export function SpeakerPage({ id }: { id: string }) {
  const s = useSummit();
  const p = s.speakers.find((x) => x.id === id)!;
  const theirs = s.sessions.filter((x) => x.speakers.includes(id)).sort(inOrder);
  return (
    <div className="stage -mt-(--header) pt-(--header)"><Backdrop />
    <div className="page pb-28 pt-8 sm:pt-12">
      <Link href="/nexus/speakers" className="eyebrow inline-flex min-h-11 items-center gap-2 transition-colors hover:text-frost"><span aria-hidden="true">←</span> Speakers</Link>
      <div className="mt-6 grid items-end gap-10 md:grid-cols-[minmax(0,24rem)_1fr] md:gap-16"><div className="frame"><Face who={p} live sizes="(min-width: 48rem) 384px, 90vw" alt={`Portrait of ${p.name}`} className="aspect-[4/5]! rounded-none!" /></div><div><p><Theme id={p.theme} /></p><h1 className="h1 mt-5">{p.name}</h1><p className="lede mt-5">{p.role}, {p.org}</p><p className="mt-8 max-w-2xl text-xl leading-relaxed">{p.bio}</p></div></div>
      <h2 className="eyebrow mt-20 border-t border-edge pb-2 pt-6">{theirs.length === 1 ? "On stage" : `${count(theirs.length, "session")}`}</h2>
      <ul className="border-b border-edge [&>li:first-child]:border-t-0">{theirs.map((x) => <SessionRow key={x.id} session={x} />)}</ul>
      {!theirs.length && <p>Not on the programme at the moment.</p>}
    </div>
    </div>
  );
}

