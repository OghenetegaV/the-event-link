"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { exhibitors, exhibits } from "./data";
import { search } from "./logic";
import { spaceIds, spaces, type Space } from "./model";
import { useDemo, useReady } from "./store";
import { PageHead, Tile } from "./ui";

/** The whole exhibition without 3D: the same works, makers and rooms, as an ordinary page. */
export function Directory() {
  const s = useDemo(), ready = useReady(), [q, setQ] = useState(""), [space, setSpace] = useState<Space | "">(""), [saved, setSaved] = useState(false);
  useEffect(() => { const p = new URLSearchParams(location.search), sp = p.get("space"), text = p.get("q"); queueMicrotask(() => { if (sp && sp in spaces) setSpace(sp as Space); if (text) setQ(text.slice(0, 60)); }); }, []);
  const found = search(s, { q, space: space || undefined, saved: ready && saved }), any = q || space || saved;
  const clear = () => { setQ(""); setSpace(""); setSaved(false); };
  return (
    <>
      <PageHead kicker="12 works · 12 makers · 11 countries" title="Exhibits">Everything on show, in one list. Search by name, maker, material or city.</PageHead>
      <section className="wrap pb-20" aria-label="Find an exhibit">
        <form role="search" className="grid gap-4" onSubmit={(e) => e.preventDefault()}>
          <div className="relative max-w-[36rem]"><label htmlFor="q" className="sr-only">Search the exhibits</label><Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2" aria-hidden="true" /><input id="q" type="search" className="pl-11!" placeholder="Try lamp, Accra or aluminium" value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} autoComplete="off" /></div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
            <button type="button" className="chip" aria-pressed={!space} onClick={() => setSpace("")}>Every room</button>
            {spaceIds.filter((id) => exhibits.some((x) => x.space === id)).map((id) => <button key={id} type="button" className="chip" aria-pressed={space === id} onClick={() => setSpace(space === id ? "" : id)}><i className="dot" style={{ background: spaces[id].colour }} aria-hidden="true" />{spaces[id].name}</button>)}
            <button type="button" className="chip" aria-pressed={saved} onClick={() => setSaved(!saved)}>Saved{ready && s.saved.length > 0 && ` (${s.saved.length})`}</button>
          </div>
        </form>
        <p className="mono muted mt-6" role="status">{found.length === exhibits.length ? "Showing all 12" : `${found.length} of 12`}</p>
        {found.length ? <div className="mt-4 grid grid-cols-2 gap-1.5 md:grid-cols-3 xl:grid-cols-4">{found.map((x, i) => <Tile key={x.id} x={x} priority={i < 4} />)}</div> : (
          <div className="rule mt-4 py-12"><h2 className="title text-[1.75rem]">{saved && !q && !space ? "You haven't saved anything yet." : "Nothing on show matches that."}</h2><p className="mt-2 max-w-[34rem]">{saved && !q && !space ? "Use the bookmark on any exhibit and it'll be kept here and in My visit." : "Check the spelling, or try a material, a city or a maker's name instead."}</p><p className="mt-5"><button type="button" className="btn line" onClick={clear}>Show all 12</button></p></div>
        )}
        {any && found.length > 0 && <p className="mt-6"><button type="button" className="link font-semibold" onClick={clear}>Clear the search and filters</button></p>}
      </section>
      <section className="rule bg-(--white)" aria-labelledby="makers">
        <div className="wrap py-16">
          <h2 id="makers" className="display text-[clamp(2rem,5vw,4rem)]">Makers, A to Z</h2>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">{[...exhibitors].sort((a, b) => a.name.localeCompare(b.name)).map((m) => (
            <li key={m.id} className="rule py-4"><h3 className="title text-[1.25rem]">{m.name}</h3><p className="mono muted mt-1">{m.city}, {m.country}</p><p className="mt-2 text-[0.9375rem] leading-snug">{m.tagline}</p><ul className="mt-2 flex flex-wrap gap-x-4">{exhibits.filter((x) => x.exhibitor === m.id).map((x) => <li key={x.id}><Link className="link font-semibold" href={`/beyond/exhibits/${x.id}`}>{x.title}</Link></li>)}</ul></li>
          ))}</ul>
        </div>
      </section>
    </>
  );
}
