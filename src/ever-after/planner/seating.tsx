"use client";
import { useState } from "react";
import { dietOf, dining, guestName, restoreSeats, seat, seatedAt, seatEveryone, seatMap, tableName } from "../logic";
import { tables, type Guest, type Invitation } from "../model";
import { as, update, useWedding } from "../store";
import { useDesk } from "./frame";

const initials = (n: string) => n.split(" ").filter((w) => !/^(Dr|Uncle|Aunty|Grandma|van)$/.test(w)).map((w) => w[0]).slice(0, 2).join("");

/** Choose a guest, then choose a table. It works the same with a mouse, a thumb or a keyboard, so nothing needs dragging. */
export function Seating() {
  const state = useWedding();
  const { role, who, run } = useDesk();
  const [picked, setPicked] = useState<string | null>(null);
  const edit = role === "planner";
  const all = dining(state);
  const waiting = all.filter((d) => !d.guest.table);
  const chosen = all.find((d) => d.guest.id === picked);
  const name = (d: { guest: Guest; invitation: Invitation }) => guestName(d.invitation, d.guest);
  const place = (table: string | null) => { if (chosen && run((s, c) => seat(s, chosen.guest.id, table, c), table ? `${name(chosen)} is at ${tableName(table)}` : `${name(chosen)} needs a table`)) setPicked(null); };
  function auto() {
    const before = seatMap(state);
    run((s, c) => seatEveryone(s, c), undefined, () => update((s) => restoreSeats(s, before, as(who))));
  }
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="h2">Seating</h1><p className="mt-2 text-moss">{all.length - waiting.length} of {all.length} dinner guests have a table. Each table seats eight.</p></div>
        {edit && waiting.length > 0 && <button type="button" className="btn small" onClick={auto}>Seat the other {waiting.length} for me</button>}
      </div>
      {edit && (
        <section className="sticky top-0 z-20 -mx-3 mt-6 border-b border-rule bg-lily px-3 py-4" aria-labelledby="unseated">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="unseated" className="plain">{chosen ? `Choose a table for ${name(chosen)}` : waiting.length ? "Waiting for a table. Choose someone to start" : "Everyone has a table. Choose anyone to move them"}</h2>
            {chosen && <span className="flex gap-4">{chosen.guest.table && <button type="button" className="link min-h-11" onClick={() => place(null)}>Take off this table</button>}<button type="button" className="link min-h-11" onClick={() => setPicked(null)}>Cancel</button></span>}
          </div>
          {!chosen?.guest.table && waiting.length > 0 && (
            <ul className="mt-3 flex max-h-40 flex-wrap gap-2 overflow-y-auto p-1">{waiting.map((d) => <li key={d.guest.id}><button type="button" aria-pressed={picked === d.guest.id} onClick={() => setPicked(picked === d.guest.id ? null : d.guest.id)} className="min-h-11 border border-aloe bg-white px-3 aria-pressed:bg-aloe aria-pressed:text-white">{name(d)}</button></li>)}</ul>
          )}
        </section>
      )}
      <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {tables.map((t) => {
          const here = seatedAt(state, t.id), full = here.length >= t.seats;
          return (
            <li key={t.id}>
              <div className="relative mx-auto aspect-square w-64">
                <button type="button" disabled={!chosen || full || chosen.guest.table === t.id} onClick={() => place(t.id)} aria-label={`${t.name}, ${here.length} of ${t.seats} seats taken${chosen && !full ? `. Seat ${name(chosen)} here` : ""}`}
                  className="absolute inset-[23%] rounded-full border border-rule bg-white text-center enabled:cursor-pointer enabled:border-2 enabled:border-bloom enabled:bg-shell enabled:hover:bg-bloom enabled:hover:text-white">
                  <span className="display block text-xl leading-tight">{t.name}</span><span className="text-sm">{full ? "Full" : `${t.seats - here.length} free`}</span>
                </button>
                {Array.from({ length: t.seats }, (_, n) => {
                  const a = (n / t.seats) * 2 * Math.PI - Math.PI / 2, d = here[n];
                  const style = { left: `${50 + 41 * Math.cos(a)}%`, top: `${50 + 41 * Math.sin(a)}%` };
                  const cls = "absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-sm font-semibold";
                  if (!d) return <span key={n} aria-hidden="true" style={style} className={`${cls} border border-dashed border-[#a9b5ae]`} />;
                  const look = `${cls} ${picked === d.guest.id ? "bg-bloom text-white ring-3 ring-bloom ring-offset-2" : "bg-aloe text-white"}`;
                  return edit ? <button key={n} type="button" style={style} aria-pressed={picked === d.guest.id} aria-label={`${name(d)}, at ${t.name}`} title={name(d)} onClick={() => setPicked(picked === d.guest.id ? null : d.guest.id)} className={`${look} cursor-pointer`}>{initials(name(d))}</button> : <span key={n} style={style} title={name(d)} className={look}>{initials(name(d))}</span>;
                })}
              </div>
              {here.length > 0 && <ul className="mx-auto mt-4 max-w-72 text-sm">{here.map((d) => { const food = dietOf(d.invitation.reply?.guests[d.guest.id]); return <li key={d.guest.id} className="border-t border-rule py-1.5">{name(d)}{d.guest.child && " (child)"}{food && <span className="block text-moss first-letter:uppercase">{food}</span>}</li>; })}</ul>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
