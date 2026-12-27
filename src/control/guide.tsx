"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { access, people, roleIds, roles } from "./model";
import { resetDemo, setRole, storageBlocked, useReady, useRole } from "./store";
import { Face, flash } from "./ui";

/** One small panel in the corner holds everything about the concept, so the product's own screens can read like the real thing. */
export function ConceptTray() {
  const role = useRole(), ready = useReady(), router = useRouter(), [open, setOpen] = useState(false);
  if (!ready) return null;
  if (!open) return <div className="cr-tray no-print"><button type="button" className="open" onClick={() => setOpen(true)} aria-expanded="false">Concept<span className="font-normal opacity-80 max-sm:hidden">switch role</span></button></div>;
  return (
    <aside className="cr-tray no-print" aria-label="About this concept">
      <div className="sheet">
        <div className="flex items-start justify-between gap-3 p-4 pb-2"><p className="leading-snug"><b>Independent concept project</b>, created by The Event Link. The festival, the people and the numbers are invented, and the portraits are AI-generated.</p><button type="button" className="act shrink-0" onClick={() => setOpen(false)} aria-expanded="true">Close</button></div>
        <div className="px-2 pb-2">
          <h2 className="px-2 pt-2 text-[0.75rem] font-semibold uppercase tracking-wider text-white/70">Sit in someone else&apos;s seat</h2>
          <ul className="mt-1">{roleIds.map((r) => (
            <li key={r}><button type="button" className="seat" aria-pressed={r === role} onClick={() => { setRole(r); if (!access(r, "team")) router.push("/control-room"); flash(`You're now ${people[roles[r].person].name}, ${roles[r].name.toLowerCase()}.`); }}>
              <Face who={roles[r].person} size={32} /><span><b className="block">{roles[r].name}</b><span className="block text-[0.8125rem] leading-snug text-white/75">{roles[r].about}</span></span>
            </button></li>
          ))}</ul>
        </div>
        <div className="border-t border-white/12 p-4">
          <h2 className="text-[0.75rem] font-semibold uppercase tracking-wider text-white/70">Things to try</h2>
          <ol className="mt-2 grid list-decimal gap-1.5 pl-5 text-[0.8125rem] leading-snug text-white/85">
            <li>As the director, deal with the first alert on the overview.</li>
            <li>Ask <Link className="underline underline-offset-2" href="/control-room/what-if?kind=late&delivery=d-led">what happens if the LED wall is a day late</Link>.</li>
            <li>Become the volunteer, and see how little he&apos;s shown.</li>
            <li>Open the <Link className="underline underline-offset-2" href="/control-room/map">site map</Link> and pick a zone.</li>
          </ol>
          <p className="mt-4 flex flex-wrap gap-2"><button type="button" className="act" onClick={() => { resetDemo(); router.refresh(); flash("Back to Tuesday afternoon, as it was."); }}>Start again</button></p>
          <p className="mt-3 text-[0.75rem] leading-snug text-white/65">It&apos;s always Tuesday 8 February at 14:20 here. Everything you change stays in this browser, and nothing is sent to anyone.{storageBlocked() && " This browser won't save changes, so they'll be gone when you close the tab."}</p>
        </div>
      </div>
    </aside>
  );
}
