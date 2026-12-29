"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { exhibits, partners, sessions, speakers } from "./data";
import { when } from "./logic";
import { clock, day, show, spaceIds, spaces, span, zoneName, type Space } from "./model";
import { Stage, type Label } from "./stage";
import { useReady } from "./store";
import { Status, Tile } from "./ui";

/** The six rooms as plain coloured blocks, for a browser that can't draw the 3D plan. */
export function Rooms({ to = (id: Space) => `/beyond/exhibits?space=${id}` }: { to?: (id: Space) => string }) {
  return <ul className="grid size-full grid-cols-2 gap-1.5 p-3 md:grid-cols-3">{spaceIds.map((id, i) => <li key={id} className="min-h-28"><Link href={to(id)} className="flex size-full flex-col justify-between p-4" style={{ background: spaces[id].colour, color: spaces[id].ink }}><span className="mono">0{i + 1}</span><span className="title text-[1.375rem]">{spaces[id].name}</span></Link></li>)}</ul>;
}

function Hero() {
  const router = useRouter();
  const labels: Label[] = spaceIds.map((id) => ({ key: `space:${id}`, node: <button type="button" tabIndex={-1} className="tag room" onClick={() => router.push(`/beyond/explore?space=${id}`)}><i className="dot" style={{ background: spaces[id].colour }} aria-hidden="true" />{spaces[id].short}</button> }));
  return (
    <section className="relative border-b-[1.5px] border-(--ink) md:h-[calc(100svh-3.75rem)] md:min-h-[40rem]" aria-labelledby="hero-title">
      <Stage name="A plan of the exhibition: six open rooms in different colours around a round atrium." view={{ kind: "plan" }} auto labels={labels} onPick={(key) => key.startsWith("space:") && router.push(`/beyond/explore?space=${key.slice(6)}`)} 
        className="h-[58svh] min-h-80 md:absolute! md:inset-0 md:h-auto! md:min-h-0" fallback={<Rooms to={(id) => `/beyond/explore?space=${id}`} />} />
      <div className="pointer-events-none relative flex flex-col justify-between gap-8 p-[clamp(1.1rem,3.4vw,3rem)] max-md:border-t-[1.5px] max-md:border-(--ink) md:absolute md:inset-0">
        <p className="mono flex flex-wrap gap-x-6 gap-y-1 max-md:order-2"><span>{show.dates}</span><span>{show.where}</span><span>Free to visit</span></p>
        <div className="max-md:order-1">
          <h1 id="hero-title" className="display text-[clamp(3.3rem,11vw,10.5rem)]">Form &amp;<br />Future</h1>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <p className="lede max-w-[27rem] font-medium">{show.line}. Twelve works, six rooms, and no queue at the door.</p>
            <p className="pointer-events-auto flex flex-wrap gap-3"><Link className="btn" href="/beyond/explore">Enter the exhibition<ArrowRight className="size-4" aria-hidden="true" /></Link><Link className="btn line bg-(--paper)!" href="/beyond/exhibits">Browse without 3D</Link></p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  const ready = useReady(), tz = ready ? undefined : "UTC";
  const live = sessions.find((x) => when(x) === "live"), next = sessions.filter((x) => when(x) === "soon" || when(x) === "later").slice(0, 3), picks = ["tide", "mycel", "moon", "fold"].map((id) => exhibits.find((x) => x.id === id)!);
  const who = (ids: string[]) => ids.map((id) => speakers.find((x) => x.id === id)!.name).join(" and ");
  return (
    <>
      <Hero />
      {live && (
        <Link href="/beyond/programme#now" className="block bg-(--ink) text-(--white)">
          <span className="wrap flex flex-wrap items-center gap-x-5 gap-y-2 py-4"><span className="mono badge live">On now</span><span className="title text-[1.125rem]">{live.title}</span><span className="text-white/75">with {who(live.speakers)}</span><span className="ml-auto inline-flex items-center gap-1.5 font-semibold">Watch<ArrowRight className="size-4" aria-hidden="true" /></span></span>
        </Link>
      )}

      <section className="wrap grid gap-10 py-20 md:grid-cols-[1.5fr_1fr] md:py-28">
        <p className="title text-[clamp(1.7rem,3.6vw,3.1rem)] leading-[1.12]!">An exhibition with no building. Walk through six rooms from wherever you are, turn every object round in your hands, and write to the person who made it.</p>
        <dl className="grid grid-cols-2 content-start gap-x-6 gap-y-7">{([["12", "works on show"], [String(show.count.countries), "countries"], [String(sessions.length), "talks, films and visits"], ["0", "tickets needed"]] as const).map(([n, t]) => <div key={t} className="rule pt-3"><dt className="display text-[clamp(2.4rem,5vw,4rem)]">{n}</dt><dd className="mt-1 font-medium">{t}</dd></div>)}</dl>
      </section>

      <section aria-labelledby="rooms" className="rule">
        <div className="wrap flex items-end justify-between gap-6 pb-6 pt-14"><h2 id="rooms" className="display text-[clamp(2.2rem,6vw,5rem)]">Six rooms</h2><Link className="link font-semibold max-sm:hidden" href="/beyond/explore">See the whole plan</Link></div>
        <ul>{spaceIds.map((id, i) => (
          <li key={id} className="rule">
            <Link href={`/beyond/explore?space=${id}`} className="group relative block overflow-hidden">
              <span className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" style={{ background: spaces[id].colour }} aria-hidden="true" />
              <span className="wrap relative grid items-center gap-x-6 gap-y-1 py-6 transition-colors duration-300 md:grid-cols-[4rem_1.2fr_1fr_auto] md:py-8" style={{ ["--on" as string]: spaces[id].ink }}>
                <span className="mono flex items-center gap-3"><i className="dot" style={{ background: spaces[id].colour }} aria-hidden="true" />0{i + 1}</span>
                <span className="title text-[clamp(1.7rem,4.2vw,3.4rem)] group-hover:text-(--on) group-focus-visible:text-(--on)">{spaces[id].name}</span>
                <span className="max-w-[26rem] group-hover:text-(--on) group-focus-visible:text-(--on)">{spaces[id].about}</span>
                <ArrowUpRight className="size-7 max-md:hidden group-hover:text-(--on)" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}</ul>
      </section>

      <section aria-labelledby="onshow" className="rule">
        <div className="wrap pb-20 pt-14">
          <div className="flex items-end justify-between gap-6"><h2 id="onshow" className="display text-[clamp(2.2rem,6vw,5rem)]">On show</h2><Link className="link font-semibold" href="/beyond/exhibits">All twelve works</Link></div>
          <div className="mt-8 grid grid-cols-2 gap-1.5 lg:grid-cols-4">{picks.map((x) => <Tile key={x.id} x={x} />)}</div>
        </div>
      </section>

      <section aria-labelledby="coming" className="bg-(--white)">
        <div className="wrap grid gap-10 py-20 md:grid-cols-[1fr_1.6fr]">
          <div><h2 id="coming" className="display text-[clamp(2.2rem,6vw,5rem)]">Coming up</h2><p className="mt-4 max-w-[24rem]">Talks, studio visits and films, live in the Speaker theatre and there to watch again. Times are shown in your own time zone{ready && <> ({zoneName()})</>}.</p><p className="mt-6"><Link className="btn line" href="/beyond/programme">The full programme</Link></p></div>
          <ul>{next.map((x) => (
            <li key={x.id} className="rule grid gap-x-6 gap-y-1 py-5 sm:grid-cols-[9.5rem_1fr]">
              <p className="mono pt-1">{day(x.start, tz)}<br />{clock(x.start, tz)}</p>
              <div><p className="flex flex-wrap items-center gap-3"><Status x={x} /><span className="mono muted">{x.kind}</span></p><h3 className="title mt-2 text-[1.5rem]"><Link className="link decoration-transparent hover:decoration-current" href={`/beyond/programme#${x.id}`}>{x.title}</Link></h3><p className="mt-1">{who(x.speakers)} · {span(x.start, x.minutes, tz)}</p></div>
            </li>
          ))}</ul>
        </div>
      </section>

      <section id="partners" aria-labelledby="partners-h" className="rule scroll-mt-16">
        <div className="wrap pb-20 pt-14">
          <h2 id="partners-h" className="display text-[clamp(2.2rem,6vw,5rem)]">Made possible by</h2>
          <ul className="mt-8 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">{partners.map((p) => <li key={p.id} className="flex min-h-64 flex-col justify-between p-5 text-white" style={{ background: p.colour }}><p className="mono">{p.role}</p><div><h3 className="title text-[1.75rem]">{p.name}</h3><p className="mt-2 text-[0.9375rem] leading-snug text-white/90">{p.about}</p></div></li>)}</ul>
        </div>
      </section>

      <section className="bg-(--ink) text-(--white)">
        <div className="wrap flex flex-wrap items-end justify-between gap-8 py-20 md:py-28"><h2 className="display max-w-[14ch] text-[clamp(2.6rem,8vw,7rem)]">The doors are open. Step inside.</h2><p className="flex flex-wrap gap-3"><Link className="btn light" href="/beyond/explore">Enter the exhibition<ArrowRight className="size-4" aria-hidden="true" /></Link><Link className="btn border-white!" href="/beyond/programme">See what&apos;s on</Link></p></div>
      </section>
    </>
  );
}
