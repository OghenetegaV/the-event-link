"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, use, useState } from "react";
import { planner, type Role } from "../model";
import { as, attempt, setDevice, useDevice, useReady } from "../store";
import type { State } from "../model";

const roles: Record<Role, { name: string; who: string; about: string; pages: string[] }> = {
  planner: { name: "Planner", who: planner.name, about: "Sees and changes everything.", pages: ["", "guests", "seating", "messages", "door", "activity"] },
  couple: { name: "The couple", who: "Amara and Daniel", about: "Sees replies and seating. Private access notes and contact details stay with the planner.", pages: ["", "guests", "seating"] },
  door: { name: "Door team", who: "Door team", about: "Sees names, tables and arrivals only.", pages: ["door"] },
};
const tabs = [["", "Overview"], ["guests", "Guests"], ["seating", "Seating"], ["messages", "Messages"], ["door", "Door"], ["activity", "Activity"]];

type Say = (text: string, undo?: () => void) => void;
type Outcome = { ok: true; state: State; note?: string } | { ok: false; reason: string };
const Desk = createContext<{ role: Role; who: string; say: Say; run: (change: (s: State, ctx: ReturnType<typeof as>) => Outcome, done?: string, undo?: () => void) => boolean }>(null!);
export const useDesk = () => use(Desk);

export function PlannerFrame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const page = path.split("/")[3] ?? "";
  const role = useDevice().role;
  const ready = useReady();
  const me = roles[role] ?? roles.planner;
  const [note, setNote] = useState<{ text: string; undo?: () => void; bad?: boolean } | null>(null);
  const say: Say = (text, undo) => setNote({ text, undo });
  const run = (change: (s: State, ctx: ReturnType<typeof as>) => Outcome, done?: string, undo?: () => void) => {
    const r = attempt((s) => change(s, as(me.who)));
    const text = r.ok ? (done ?? r.note) : r.reason;
    if (text) setNote({ text, undo, bad: !r.ok });
    return r.ok;
  };
  const allowed = me.pages.includes(page);
  return (
    <Desk value={{ role, who: me.who, say, run }}>
      <div className="border-b border-rule bg-white">
        <div className="page max-w-[86rem]! flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pt-4">
          <p className="display text-2xl">Amara <span className="amp">&amp;</span> Daniel <span className="font-sans text-base text-moss">Planner&apos;s workspace</span></p>
          <fieldset className="flex flex-wrap items-center gap-x-1">
            <legend className="sr-only">See this as</legend>
            <span aria-hidden="true" className="mr-2 text-sm text-moss">See this as</span>
            {(Object.keys(roles) as Role[]).map((r) => (
              <label key={r} className="flex min-h-11 cursor-pointer items-center border-b-2 border-transparent px-2 text-sm has-checked:border-bloom has-checked:font-semibold has-focus-visible:outline-3 has-focus-visible:outline-bloom">
                <input type="radio" name="role" className="sr-only" checked={role === r} onChange={() => { setDevice({ role: r }); setNote(null); }} />{roles[r].name}
              </label>
            ))}
          </fieldset>
          <nav aria-label="Workspace" className="-mx-2 w-[calc(100%+1rem)]">
            <ul className="grid grid-cols-3 sm:flex sm:gap-1">
              {tabs.filter(([id]) => me.pages.includes(id)).map(([id, label]) => (
                <li key={id}><Link href={`/ever-after/planner${id && `/${id}`}`} aria-current={page === id ? "page" : undefined} className="flex min-h-12 items-center border-b-3 border-transparent px-3 font-medium hover:border-rule aria-[current]:border-aloe aria-[current]:font-semibold">{label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="page max-w-[86rem]! py-8 sm:py-12">
        {!ready && <p role="status">Opening the guest list</p>}
        {allowed ? <div hidden={!ready}>{children}</div> : (
          <div className="py-10"><h1 className="h2">{me.name} can&apos;t open this page</h1><p className="mt-4 max-w-xl">{me.about} In real use each person signs in, and the server enforces what they can see.</p><Link className="btn mt-6" href={`/ever-after/planner${me.pages[0] && `/${me.pages[0]}`}`}>Go to {tabs.find(([t]) => t === me.pages[0])![1].toLowerCase()}</Link></div>
        )}
      </div>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4">
        {note && (
          <div className={`pointer-events-auto flex max-w-xl items-center gap-4 px-5 py-2 text-white shadow-lg ${note.bad ? "bg-bloom" : "bg-aloe"}`}>
            <p className="py-2">{note.text}</p>
            {note.undo && <button type="button" className="link min-h-11" onClick={() => { note.undo!(); setNote(null); }}>Undo</button>}
            <button type="button" className="link min-h-11" onClick={() => setNote(null)}>Dismiss</button>
          </div>
        )}
      </div>
    </Desk>
  );
}
