"use client";
import { FileCheck2, FileWarning, Phone } from "lucide-react";
import Link from "next/link";
import { act, vendorsFor } from "./logic";
import { access, fromNow, money, people, roles, seesMoney, stamp, zones, type Delivery, type State, type Vendor } from "./model";
import { Drawer, Loading, NoAccess, PageHead, Who, run, useOpen, useSeat, type Tone } from "./ui";

const tone = (d: Delivery): Tone => (d.status === "delivered" ? "clear" : d.status === "unconfirmed" ? "watch" : undefined);
const word = { delivered: "On site", confirmed: "Confirmed", unconfirmed: "Not confirmed" } as const;
const next = (s: State, v: Vendor) => s.deliveries.filter((d) => d.vendor === v.id && d.status !== "delivered").sort((a, b) => a.due - b.due)[0];

function Detail({ v, s }: { v: Vendor; s: State }) {
  const { role } = useSeat(), acc = access(role, "vendors"), mine = acc === "edit" || (acc === "own" && v.coordinator === roles[role].person), list = s.deliveries.filter((d) => d.vendor === v.id).sort((a, b) => a.due - b.due), waits = s.tasks.filter((t) => t.status !== "done" && t.after?.some((a) => list.some((d) => d.id === a && d.status !== "delivered")));
  return (
    <>
      <p className="label">{zones[v.zone].name}</p>
      <h2 className="serif mt-2 text-[2rem]">{v.name}</h2>
      <p className="dim mt-1">{v.service}</p>
      <p className="mt-4 flex flex-wrap items-center gap-2">{v.agreement === "signed" ? <span className="pill" data-tone="clear"><FileCheck2 className="size-3.5" aria-hidden="true" />Agreement signed</span> : <span className="pill" data-tone="act"><FileWarning className="size-3.5" aria-hidden="true" />Agreement not signed</span>}{seesMoney(role) && <span className="num text-[0.875rem]">{money(v.cost)}</span>}</p>
      {v.agreement === "waiting" && <p className="mt-3 rounded-lg bg-(--act-bg) p-3.5 text-(--act)">Their team is due on site {stamp(v.starts)} and won&apos;t come without a signed agreement. {seesMoney(role) ? <Link href="/control-room/budget#requests" className="font-semibold underline underline-offset-2">Review the request</Link> : `${people.daniel.name} signs it.`}</p>}

      <h3 className="label mt-7">Contact</h3>
      <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1"><b className="font-semibold">{v.contact}</b><a href={`tel:${v.phone.replace(/ /g, "")}`} className="link inline-flex items-center gap-1.5"><Phone className="size-3.5" aria-hidden="true" />{v.phone}</a></p>
      <h3 className="label mt-6">Looked after by</h3>
      <p className="mt-2"><Who who={v.coordinator} size={34} /></p>
      <h3 className="label mt-6">What they need on site</h3>
      <p className="mt-2 leading-relaxed">{v.setup}</p>

      <h3 className="label mt-7">Deliveries</h3>
      <ul className="rows mt-2 rounded-lg border border-(--line)">{list.map((d) => (
        <li key={d.id} className="px-3.5 py-3">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><b className="font-semibold">{d.what}</b><span className="pill ml-auto" data-tone={tone(d)}>{word[d.status]}</span></p>
          <p className="dim mt-0.5 text-[0.8125rem]">{d.status === "delivered" ? `Arrived at ${zones[d.zone].the}` : `Due ${stamp(d.due)}, ${fromNow(d.due, s.now)}, at ${zones[d.zone].the}`}{d.reminded ? `. Called ${d.reminded} ${d.reminded > 1 ? "times" : "time"} today` : ""}</p>
          {mine && d.status !== "delivered" && <p className="mt-2.5 flex flex-wrap gap-2">
            {d.status === "unconfirmed" && <><button type="button" className="btn" onClick={() => run((x) => act(x, { kind: "confirm", delivery: d.id }, role), "Confirmed. The alert is cleared.")}>They&apos;ve confirmed</button><button type="button" className="btn line" onClick={() => run((x) => act(x, { kind: "remind", delivery: d.id }, role), "Call logged.")}>Log a call</button></>}
            <button type="button" className="btn line" onClick={() => run((x) => act(x, { kind: "received", delivery: d.id }, role), "Marked as on site. Work that was waiting for it can start.")}>It&apos;s arrived</button>
          </p>}
        </li>
      ))}{!list.length && <li className="dim px-3.5 py-3">No deliveries. This supplier brings a team, not kit.</li>}</ul>
      {waits.length > 0 && <><h3 className="label mt-7">Work waiting for them</h3><ul className="mt-2 grid gap-1.5">{waits.map((t) => <li key={t.id}><Link className="link" href={`/control-room/team?open=${t.id}`}>{t.title}</Link><span className="dim"> , {people[t.owner].name}</span></li>)}</ul></>}
      {!mine && acc === "view" && <p className="dim mt-7 text-[0.8125rem]">You can read supplier records but not change them.</p>}
    </>
  );
}

export function Vendors() {
  const { ready, state: s, role } = useSeat(), [open, setOpen] = useOpen();
  if (!ready) return <Loading />;
  const acc = access(role, "vendors");
  if (!acc) return <NoAccess area="vendors" />;
  const list = vendorsFor(s, role), ids = new Set(list.map((v) => v.id)), chase = s.deliveries.filter((d) => ids.has(d.vendor) && d.status === "unconfirmed").sort((a, b) => a.due - b.due), picked = list.find((v) => v.id === open), cash = seesMoney(role);
  return (
    <>
      <PageHead title="Vendors">{acc === "own" ? `The ${list.length} suppliers you look after. ${s.vendors.length - list.length} others belong to ${people.yusuf.name}.` : `${list.length} suppliers, ${s.deliveries.filter((d) => d.status !== "delivered").length} deliveries still to come.`}</PageHead>
      {chase.length > 0 && <section aria-labelledby="chase" className="mb-8"><h2 id="chase" className="head mb-3 flex items-center gap-2"><span className="dot" data-tone="watch" />Not confirmed yet</h2>
        <ul className="grid gap-3 md:grid-cols-2">{chase.map((d) => { const v = s.vendors.find((x) => x.id === d.vendor)!; return (
          <li key={d.id} className="panel alert p-4 pl-5" data-level={d.due - s.now < 8 ? 1 : 2}><p className="font-semibold">{d.what}</p><p className="dim text-[0.875rem]">{v.name}. Due {stamp(d.due)}, {fromNow(d.due, s.now)}.</p><p className="mt-3"><button type="button" className="btn line" onClick={() => setOpen(v.id)}>Open {v.name}</button></p></li>
        ); })}</ul>
      </section>}
      <section aria-labelledby="all" className="panel overflow-x-auto"><h2 id="all" className="sr-only">All suppliers</h2>
        <table className="min-w-[44rem]">
          <thead><tr><th>Supplier</th><th>Looked after by</th><th>Agreement</th><th>Next delivery</th>{cash && <th className="n">Cost</th>}</tr></thead>
          <tbody>{list.map((v) => { const d = next(s, v); return (
            <tr key={v.id}>
              <td><button type="button" className="link text-left" onClick={() => setOpen(v.id)}>{v.name}</button><span className="dim block text-[0.8125rem]">{v.service}</span></td>
              <td>{people[v.coordinator].name}</td>
              <td><span className="pill" data-tone={v.agreement === "signed" ? "clear" : "act"}>{v.agreement === "signed" ? "Signed" : "Not signed"}</span></td>
              <td>{d ? <><span className="flex items-center gap-2"><span className="dot" data-tone={tone(d)} />{d.what}</span><span className="dim block pl-4 text-[0.8125rem]">{stamp(d.due)}, {word[d.status].toLowerCase()}</span></> : <span className="dim">Everything is on site</span>}</td>
              {cash && <td className="n num">{money(v.cost)}</td>}
            </tr>
          ); })}</tbody>
        </table>
      </section>
      <Drawer open={!!picked} onClose={() => setOpen(null)} label="Supplier">{picked && <Detail v={picked} s={s} />}</Drawer>
    </>
  );
}
