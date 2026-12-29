"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { resetDemo, storageBlocked, useReady } from "./store";
import { flash } from "./ui";

/** One small panel in the corner holds everything about the concept, so the exhibition's own pages can read like the real thing. */
export function ConceptTray() {
  const ready = useReady(), router = useRouter(), [open, setOpen] = useState(false);
  if (!ready) return null;
  if (!open) return <div className="bv-tray no-print"><button type="button" className="open" onClick={() => setOpen(true)} aria-expanded="false">Concept</button></div>;
  const go = (props: { href: string; children: React.ReactNode }) => <Link className="underline underline-offset-2" onClick={() => setOpen(false)} {...props} />;
  return (
    <aside className="bv-tray no-print" aria-label="About this concept">
      <div className="sheet">
        <div className="flex items-start justify-between gap-3 p-4 pb-3"><p className="leading-snug"><b>Independent concept project</b>, created by The Event Link. The exhibition, its makers, their work and the partners are invented, and the speakers&apos; portraits are AI-generated.</p><button type="button" className="act shrink-0" onClick={() => setOpen(false)} aria-expanded="true">Close</button></div>
        <div className="border-t border-white/20 p-4">
          <h2 className="mono text-white/70">Things to try</h2>
          <ol className="mt-2 grid list-decimal gap-2 pl-5 leading-snug text-white/90">
            <li>{go({ href: "/beyond/explore?exhibit=tide", children: "Stand in front of the Tide lamp" })}, turn it, change its colour and switch it on.</li>
            <li>Ask its maker a question from {go({ href: "/beyond/exhibits/tide#ask", children: "the lamp's page" })}, then answer it yourself at {go({ href: "/beyond/exhibitors", children: "the exhibitor's desk" })}.</li>
            <li>Vote in the live poll on {go({ href: "/beyond/programme#now", children: "the programme" })}, and add two talks that overlap.</li>
            <li>Leave the 3D behind: {go({ href: "/beyond/exhibits", children: "the same exhibition as a list" })}, with a search that forgives a typo.</li>
          </ol>
          <p className="mt-4"><button type="button" className="act" onClick={() => { resetDemo(); setOpen(false); router.refresh(); flash("Back to the third afternoon, as it was."); }}>Start again</button></p>
          <p className="mt-3 text-[0.8125rem] leading-snug text-white/70">It&apos;s always the exhibition&apos;s third afternoon here. Everything you save or send stays in this browser, and no message or file leaves it.{storageBlocked() && " This browser won't save changes, so they'll be gone when you close the tab."}</p>
        </div>
      </div>
    </aside>
  );
}
