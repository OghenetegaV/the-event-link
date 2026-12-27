"use client";
import Link from "next/link";
import { concerns, settleAlert, totals } from "../logic";
import { when } from "../format";
import { diets, stayName, stays, type StayId } from "../model";
import { as, update, useWedding } from "../store";
import { useDesk } from "./frame";

export function Overview() {
  const state = useWedding();
  const { role, who } = useDesk();
  const t = totals(state);
  const open = state.alerts.filter((a) => !a.done && !(role !== "planner" && a.kind === "access"));
  const worries = concerns(state);
  const replies = state.invitations.filter((i) => i.reply);
  const eating = replies.flatMap((i) => Object.values(i.reply!.guests)).filter((g) => g.going?.length);
  const food = diets.map((d) => [d, eating.filter((g) => g.diet.includes(d)).length] as const).filter(([, n]) => n);
  const notes = eating.filter((g) => g.dietNote).length;
  const rooms = ([...stays.map((s) => s.id), "own", "help", ""] as (StayId | "")[]).map((id) => [id, replies.filter((i) => i.reply!.travel.stay === id && Object.values(i.reply!.guests).some((g) => g.going?.length)).length] as const).filter(([, n]) => n);
  const bar = [["Coming", t.coming, "bg-aloe"], ["Still to reply", t.waiting, "bg-[#c9b98f]"], ["Can't come", t.declined, "bg-bloom"]] as const;

  return (
    <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-14">
        <section>
          <h1 className="h2">{t.coming} of {t.invited} guests are coming</h1>
          <div className="mt-6 flex h-4 gap-0.5" aria-hidden="true">{bar.map(([l, n, c]) => n > 0 && <span key={l} className={c} style={{ flexGrow: n }} />)}</div>
          <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
            {bar.map(([l, n, c]) => <div key={l} className="flex items-center gap-2.5"><span aria-hidden="true" className={`size-3 ${c}`} /><dt>{l}</dt><dd className="font-semibold tabular-nums">{n}</dd></div>)}
          </dl>
          {t.possible > 0 && <p className="mt-3 text-moss">Up to {t.possible} more if guests who may bring someone do. {t.households} households were invited.</p>}
        </section>

        <section>
          <h2 className="h3">Needs your attention</h2>
          {open.length + worries.length === 0 ? <p className="mt-3">Nothing right now. We&apos;ll list changes here as soon as they happen.</p> : (
            <ul className="mt-4 border-b border-rule">
              {open.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-rule py-4">
                  <div className="min-w-60 flex-1"><p className="font-semibold">{a.what}</p><p className="text-moss">{a.why}. {when(a.at)}</p></div>
                  <div className="flex gap-3">
                    <Link className="btn small quiet" href={`/ever-after/planner/guests?open=${a.invitation}`}>Open</Link>
                    {role === "planner" && <button type="button" className="btn small" onClick={() => update((s) => settleAlert(s, a.id, as(who)))}>Dealt with<span className="sr-only">: {a.what}</span></button>}
                  </div>
                </li>
              ))}
              {worries.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-rule py-4">
                  <div className="min-w-60 flex-1"><p className="font-semibold">{c.what}</p><p className="text-moss">{c.why}</p></div>
                  <Link className="btn small quiet" href={`/ever-after/planner/${c.go}${c.id === "stay" ? "?show=help" : ""}`}>{c.go === "seating" ? "Go to seating" : "See who"}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="h3">Numbers for each part</h2>
          <table className="mt-4 w-full">
            <thead className="sr-only"><tr><th>Part</th><th>When</th><th>Guests</th></tr></thead>
            <tbody>{state.events.map((e) => <tr key={e.id} className="border-y border-rule"><th scope="row" className="py-3 text-left font-semibold">{e.name}</th><td className="py-3 text-moss max-sm:hidden">{e.place}</td><td className="py-3 text-right text-xl font-semibold tabular-nums">{t.perEvent[e.id]}</td></tr>)}</tbody>
          </table>
        </section>
      </div>

      <div className="space-y-12">
        <section>
          <h2 className="h3">For the kitchen</h2>
          <dl className="mt-4">{food.map(([d, n]) => <div key={d} className="flex justify-between border-t border-rule py-2.5"><dt className="first-letter:uppercase">{d}</dt><dd className="font-semibold tabular-nums">{n}</dd></div>)}{notes > 0 && <div className="flex justify-between border-y border-rule py-2.5"><dt>Written notes to read</dt><dd className="font-semibold tabular-nums">{notes}</dd></div>}</dl>
        </section>
        <section>
          <h2 className="h3">Where households are staying</h2>
          <dl className="mt-4 border-b border-rule">{rooms.map(([id, n]) => <div key={id} className="flex justify-between border-t border-rule py-2.5"><dt>{stayName(id)}</dt><dd className="font-semibold tabular-nums">{n}</dd></div>)}</dl>
        </section>
        <section>
          <h2 className="h3">Latest</h2>
          <ul className="mt-4 space-y-4">{state.log.slice(0, 5).map((l) => <li key={l.id}><p>{l.what}</p><p className="text-sm text-moss">{l.who}, {when(l.at)}</p></li>)}</ul>
          {role === "planner" && <Link href="/ever-after/planner/activity" className="link mt-3 inline-flex min-h-11 items-center">All activity</Link>}
        </section>
      </div>
    </div>
  );
}
