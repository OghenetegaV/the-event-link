"use client";
import { useRef, useState } from "react";
import { when } from "../format";
import { checkIn, cleanCode, goingTo, guestName, passRef, tableName, totals, undoCheckIn } from "../logic";
import { useWedding } from "../store";
import { useDesk } from "./frame";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function Door() {
  const state = useWedding();
  const { run } = useDesk();
  const [search, setSearch] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const t = totals(state);
  const expected = t.perEvent.ceremony;
  const words = plain(search).split(/\s+/).filter(Boolean);
  const code = cleanCode(search);
  const found = words.length === 0 ? [] : state.invitations.flatMap((i) => {
    const byPass = cleanCode(passRef(i)) === code;
    return i.guests.filter((g) => (!g.companion || goingTo(i, g).length) && (byPass || words.every((w) => plain(guestName(i, g)).includes(w)))).map((guest) => ({ guest, invitation: i }));
  });
  const recent = state.invitations.flatMap((i) => i.guests.filter((g) => g.arrivedAt).map((guest) => ({ guest, invitation: i }))).sort((a, b) => b.guest.arrivedAt!.localeCompare(a.guest.arrivedAt!)).slice(0, 5);
  const row = ({ guest: g, invitation: i }: (typeof found)[number]) => {
    const name = guestName(i, g), ok = goingTo(i, g).includes("ceremony");
    return (
      <li key={g.id} className={`flex flex-wrap items-center justify-between gap-4 border-t border-rule py-4 ${g.arrivedAt ? "bg-[#eef2ec]" : ""} px-3`}>
        <div className="min-w-48 flex-1"><p className="text-xl font-semibold">{name}</p><p className="text-moss">{g.arrivedAt ? `Arrived ${when(g.arrivedAt)}` : ok ? g.table ? `Table ${tableName(g.table)}` : goingTo(i, g).includes("reception") ? "Table not chosen yet" : "Ceremony" : i.reply ? "Told us they weren't coming. Please ask Naledi" : "Hasn't replied. Please ask Naledi"}</p></div>
        {g.arrivedAt ? <button type="button" className="btn quiet" onClick={() => run((s, c) => undoCheckIn(s, g.id, c), `${name} is marked as not arrived`)}>Undo<span className="sr-only"> arrival of {name}</span></button> : ok && <button type="button" className="btn min-h-14! px-8!" onClick={() => { if (run((s, c) => checkIn(s, g.id, c), `${name} is in`)) { setSearch(""); input.current?.focus(); } }}>Welcome<span className="sr-only"> {name}</span></button>}
      </li>
    );
  };
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-baseline justify-between gap-3"><h1 className="h2">The garden gate</h1><p className="text-xl font-semibold tabular-nums">{t.arrived} of {expected} here</p></div>
      <label className="mt-6 block"><span className="mb-2 block font-semibold">Name, or the code under the QR square</span><input ref={input} type="search" autoComplete="off" className="input min-h-16! text-2xl!" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
      <p role="status" className="mt-3 text-moss">{words.length > 0 && (found.length ? `${found.length} found` : "Nobody by that name. Try just the first few letters, or ask Naledi.")}</p>
      <ul className="mt-2 border-b border-rule">{found.slice(0, 12).map(row)}</ul>
      {!words.length && (
        <div className="mt-6">
          <h2 className="h3">Just arrived</h2>
          {recent.length ? <ul className="mt-3 border-b border-rule">{recent.map(row)}</ul> : <p className="mt-2">Nobody yet. Try finding Priya.</p>}
          <p className="mt-8 text-sm text-moss">Once it&apos;s open, this page keeps working if the venue loses its connection. In real use, two gates working offline would compare their lists when they reconnect, and flag anyone welcomed twice.</p>
        </div>
      )}
    </div>
  );
}
