"use client";
import Link from "next/link";
import { useState } from "react";
import { when } from "../format";
import { useWedding } from "../store";

export function Activity() {
  const { log, invitations } = useWedding();
  const [who, setWho] = useState("all");
  const [count, setCount] = useState(40);
  const team = ["Naledi Mokoena", "Door team", "Amara and Daniel"];
  const shown = log.filter((l) => who === "all" || (who === "team") === team.includes(l.who));
  return (
    <div className="max-w-4xl">
      <h1 className="h2">Activity</h1>
      <p className="mt-3 max-w-xl">What changed, when, and who did it. Entries can&apos;t be edited or removed. Private notes are recorded as changed, but never repeated here.</p>
      <label className="mt-6 block max-w-xs"><span className="mb-1 block text-sm font-semibold">Show</span><select className="input" value={who} onChange={(e) => setWho(e.target.value)}><option value="all">Everyone</option><option value="guests">Guests</option><option value="team">Wedding team</option></select></label>
      <ol className="mt-6 border-b border-rule">
        {shown.slice(0, count).map((l) => {
          const home = invitations.find((i) => i.id === l.invitation);
          return <li key={l.id} className="grid gap-x-8 gap-y-1 border-t border-rule py-3.5 sm:grid-cols-[12rem_1fr]"><p className="text-moss tabular-nums">{when(l.at)}</p><div><p>{l.what}</p><p className="text-sm text-moss">{l.who}{home && <>, <Link className="link" href={`/ever-after/planner/guests?open=${home.id}`}>{home.household}</Link></>}</p></div></li>;
        })}
      </ol>
      {shown.length > count && <button type="button" className="btn small quiet mt-6" onClick={() => setCount(count + 40)}>Show more</button>}
    </div>
  );
}
