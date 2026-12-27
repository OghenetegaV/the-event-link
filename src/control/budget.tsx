"use client";
import { Download } from "lucide-react";
import { useState } from "react";
import { decide, room, summary } from "./logic";
import { access, event, first, money, people, stamp, type Expense, type State } from "./model";
import { Loading, NoAccess, PageHead, Who, flash, run, useSeat } from "./ui";

/** Starts a cell with an apostrophe if a spreadsheet would read it as a formula. */
const cell = (v: string | number) => { const t = String(v); return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
function download(s: State) {
  const rows = [["Budget line", "Planned", "Committed", "Spent", "Not committed"], ...s.lines.map((l) => [l.name, l.plan, l.committed, l.spent, l.plan - l.committed]), ["Total", ...(["plan", "committed", "spent"] as const).map((k) => s.lines.reduce((n, l) => n + l[k], 0)), s.lines.reduce((n, l) => n + l.plan - l.committed, 0)], [], ["Request", "Amount", "Budget line", "Asked by", "Decision", "Note"], ...s.expenses.map((e) => [e.what, e.amount, s.lines.find((l) => l.id === e.budget)!.name, people[e.asked].name, e.state, e.note ?? ""])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([`\ufeff${rows.map((r) => r.map(cell).join(",")).join("\r\n")}`], { type: "text/csv" }));
  a.download = "dune-festival-2028-budget.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  flash("Report downloaded. Amounts are in AED.");
}

function Request({ e, s }: { e: Expense; s: State }) {
  const { role } = useSeat(), [why, setWhy] = useState<string | null>(null), line = s.lines.find((l) => l.id === e.budget)!, after = room(s, e.budget) - e.amount;
  return (
    <li className="panel alert p-5 pl-6" data-level={after < 0 ? 1 : 2} id={e.id}>
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1"><b className="text-[1.0625rem] font-semibold">{e.what}</b><span className="num ml-auto text-[1.0625rem] font-semibold">{money(e.amount)}</span></p>
      <p className="dim mt-0.5 text-[0.875rem]">Asked for by {people[e.asked].name}, {stamp(e.at)}.{e.note ? ` ${e.note}` : ""}</p>
      <p className={`mt-3 rounded-lg p-3 text-[0.875rem] ${after < 0 ? "bg-(--act-bg) font-semibold text-(--act)" : "bg-(--soft)"}`}>{after < 0 ? `This takes ${line.name} ${money(-after)} over its plan. Contingency has ${money(room(s, "spare"))} not committed.` : `${line.name} would have ${money(after)} left to commit.`}</p>
      {why === null ? <p className="mt-4 flex flex-wrap gap-2"><button type="button" className="btn" onClick={() => run((x) => decide(x, e.id, true, role), `Approved. ${first(e.asked)} can go ahead.`)}>Approve</button><button type="button" className="btn line" onClick={() => setWhy("")}>Decline</button></p>
        : <form className="mt-4" onSubmit={(ev) => { ev.preventDefault(); if (run((x) => decide(x, e.id, false, role, why), `Declined. ${first(e.asked)} will see your reason.`)) setWhy(null); }}><label className="name" htmlFor={`why-${e.id}`}>Why not? {first(e.asked)} will see this.</label><input id={`why-${e.id}`} className="field" value={why} onChange={(ev) => setWhy(ev.target.value)} autoFocus /><p className="mt-2 flex gap-2"><button className="btn">Decline the request</button><button type="button" className="btn quiet" onClick={() => setWhy(null)}>Cancel</button></p></form>}
    </li>
  );
}

export function Budget() {
  const { ready, state: s, role } = useSeat();
  if (!ready) return <Loading />;
  if (!access(role, "budget")) return <NoAccess area="budget" />;
  const sum = summary(s), waiting = s.expenses.filter((e) => e.state === "waiting"), decided = s.expenses.filter((e) => e.state !== "waiting"), asked = waiting.reduce((n, e) => n + e.amount, 0);
  const tiles = [["Planned", sum.plan, "The agreed budget"], ["Committed", sum.committed, `${Math.round((sum.committed / sum.plan) * 100)}% of the plan`], ["Spent", sum.spent, "Paid so far"], ["Waiting for a decision", asked, `${waiting.length} ${waiting.length === 1 ? "request" : "requests"}`]] as const;
  return (
    <>
      <PageHead title="Budget" aside={<button type="button" className="btn line" onClick={() => download(s)}><Download className="size-4" aria-hidden="true" />Download the report</button>}>All amounts in {event.currency}. Only the finance lead and the event director can open this page.</PageHead>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{tiles.map(([k, v, note]) => <div key={k} className="panel p-4 sm:p-5"><dt className="label">{k}</dt><dd className="mt-3"><span className="serif block text-[2rem] leading-none sm:text-[2.25rem]">{money(v).replace("AED ", "")}</span><span className="dim mt-2 block text-[0.8125rem]">{note}</span></dd></div>)}</dl>

      <div className="mt-8 grid gap-8 *:min-w-0 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section aria-labelledby="lines"><h2 id="lines" className="head mb-3">Where the money is</h2>
          <div className="panel overflow-x-auto" tabIndex={0} role="region" aria-label="Budget lines">
            <table className="min-w-[38rem]"><thead><tr><th>Budget line</th><th className="w-[32%]"><span className="flex items-center gap-3 normal-case tracking-normal"><span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-(--ink)" />Spent</span><span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-[#9aa3c7]" />Committed</span></span></th><th className="n">Planned</th><th className="n">Not committed</th></tr></thead>
              <tbody>{s.lines.map((l) => { const left = l.plan - l.committed, top = Math.max(l.plan, l.committed); return (
                <tr key={l.id}><td className="font-semibold">{l.name}</td>
                  <td><div className="relative mt-1.5 h-2.5 overflow-hidden rounded-full bg-(--soft)" role="img" aria-label={`${money(l.spent)} spent and ${money(l.committed)} committed, of ${money(l.plan)} planned`}><i className={`absolute inset-y-0 left-0 rounded-full ${left < 0 ? "bg-(--act)" : "bg-[#9aa3c7]"}`} style={{ width: `${(l.committed / top) * 100}%` }} /><i className="absolute inset-y-0 left-0 rounded-full bg-(--ink)" style={{ width: `${(l.spent / top) * 100}%`, boxShadow: "2px 0 0 #fff" }} /></div><span className="num dim mt-1 block text-[0.75rem]">{money(l.spent).replace("AED ", "")} / {money(l.committed).replace("AED ", "")}</span></td>
                  <td className="n num">{money(l.plan).replace("AED ", "")}</td><td className={`n num ${left < 0 ? "font-semibold text-(--act)" : ""}`}>{left < 0 ? `${money(-left).replace("AED ", "")} over` : money(left).replace("AED ", "")}</td></tr>
              ); })}</tbody>
              <tfoot><tr><td className="font-semibold">Total</td><td /><td className="n num font-semibold">{money(sum.plan).replace("AED ", "")}</td><td className="n num font-semibold">{money(sum.plan - sum.committed).replace("AED ", "")}</td></tr></tfoot>
            </table>
          </div>
        </section>
        <section aria-labelledby="requests" id="requests"><h2 id="requests" className="head mb-3 flex items-center gap-2">{waiting.length > 0 && <span className="dot" data-tone="watch" />}Waiting for a decision</h2>
          {waiting.length ? <ul className="grid gap-3">{waiting.map((e) => <Request key={e.id} e={e} s={s} />)}</ul> : <p className="panel dim p-5">Nothing is waiting. New requests appear here as soon as someone asks.</p>}
          {decided.length > 0 && <><h2 className="head mb-3 mt-8">Decided</h2><ul className="panel rows">{decided.map((e) => <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5"><span className="min-w-0 grow basis-52"><b className="block font-semibold">{e.what}</b><span className="dim block text-[0.8125rem]">{e.state === "declined" && e.note ? `Declined: ${e.note}` : <Who who={e.asked} size={20} note="asked for this" />}</span></span><span className="num">{money(e.amount)}</span><span className="pill" data-tone={e.state === "approved" ? "clear" : undefined}>{e.state === "approved" ? "Approved" : "Declined"}</span></li>)}</ul></>}
        </section>
      </div>
    </>
  );
}
