"use client";
import { CalendarRange, LayoutDashboard, ListChecks, Map as MapIcon, Menu, Split, Truck, Users, Wallet, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { faces } from "./faces";
import { ConceptTray } from "./guide";
import { active, alertsFor, type Result } from "./logic";
import { access, areaIds, areas, event, initials, people, roles, span, statuses, type Area, type Person, type State, type Task } from "./model";
import { attempt, useDemo, useReady, useRole } from "./store";

export const hrefs: Record<Area, string> = { overview: "/control-room", team: "/control-room/team", vendors: "/control-room/vendors", programme: "/control-room/programme", guests: "/control-room/guests", budget: "/control-room/budget", map: "/control-room/map", whatif: "/control-room/what-if" };
const icons = { overview: LayoutDashboard, team: ListChecks, vendors: Truck, programme: CalendarRange, guests: Users, budget: Wallet, map: MapIcon, whatif: Split };
export const count = (n: number) => n.toLocaleString("en-GB");

/** Who is using this device, and the record as they're allowed to see it. */
export function useSeat() { const ready = useReady(), state = useDemo(), role = useRole(); return { ready, state, role, me: roles[role].person }; }

/* One message at a time, at the bottom of the screen. */
let note: { text: string; kind: "ok" | "error"; id: number } | null = null, timer: ReturnType<typeof setTimeout> | undefined;
const heard = new Set<() => void>();
export function flash(text: string, kind: "ok" | "error" = "ok") { note = { text, kind, id: Date.now() }; clearTimeout(timer); timer = setTimeout(() => { note = null; heard.forEach((l) => l()); }, kind === "error" ? 7000 : 4200); heard.forEach((l) => l()); }
function Toast() {
  const n = useSyncExternalStore((l) => { heard.add(l); return () => heard.delete(l); }, () => note, () => null);
  return <div aria-live="polite" role="status">{n && <p key={n.id} className="toast" data-kind={n.kind}>{n.text}</p>}</div>;
}
/** Tries a change. Says what happened, or why it was refused. */
export function run(change: (s: State) => Result, done?: string) { const r = attempt(change); if (!r.ok) flash(r.error, "error"); else if (r.note ?? done) flash((r.note ?? done)!); return r.ok; }

export const Mark = ({ className = "size-8" }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true"><rect width="32" height="32" rx="8" fill="#f4f2ed" /><path d="M9 9h6v6H9zM17 9h6v6h-6zM9 17h6v6H9z" fill="#131518" /><path d="M17 17h6v6h-6z" fill="#2440c4" /></svg>
);

function Nav() {
  const path = usePathname(), { ready, role, state } = useSeat(), urgent = ready ? active(state, alertsFor(state, role)).filter((a) => a.level === 1).length : 0;
  return (
    <ul className="grid gap-0.5">
      {areaIds.filter((a) => access(role, a)).map((a) => { const Icon = icons[a], here = a === "overview" ? path === hrefs[a] : path.startsWith(hrefs[a]); return (
        <li key={a}><Link href={hrefs[a]} className="nav" aria-current={here ? "page" : undefined}><Icon className="size-[1.05rem] shrink-0" aria-hidden="true" />{areas[a]}{a === "overview" && urgent > 0 && <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-[#e5484d] px-1.5 text-[0.6875rem] font-bold text-white"><span className="sr-only">needing a decision: </span>{urgent}</span>}</Link></li>
      ); })}
    </ul>
  );
}
function Me() {
  const { role, me } = useSeat();
  return <div className="flex items-center gap-3"><Face who={me} size={36} /><p className="min-w-0 leading-tight"><b className="block truncate text-sm font-semibold">{people[me].name}</b><span className="block truncate text-[0.8125rem] text-[#a2a7ae]">{roles[role].name}</span></p></div>;
}
function Side() {
  const path = usePathname(), [openAt, setOpenAt] = useState<string | null>(null), open = openAt === path, { state } = useSeat();
  return (
    <aside className="side no-print" data-open={open ? "" : undefined}>
      <div className="flex items-center gap-3 px-4 py-3.5 lg:px-5 lg:pt-5">
        <Link href="/control-room" className="flex items-center gap-2.5"><Mark /><span className="text-[1.0625rem] font-semibold tracking-tight">Control Room</span></Link>
        <button type="button" className="ml-auto grid size-11 place-items-center rounded-lg hover:bg-white/10 lg:hidden" aria-expanded={open} aria-controls="cr-nav" onClick={() => setOpenAt(open ? null : path)}>{open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}<span className="sr-only">Menu</span></button>
      </div>
      <nav id="cr-nav" aria-label="Control Room" className="drawer px-3 pb-4 lg:px-3.5">
        <div className="mx-1 mb-4 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <p className="label">{event.client}</p>
          <p className="serif mt-1.5 text-[1.375rem]">{event.name}</p>
          <p className="mt-1 text-[0.8125rem] leading-snug text-[#a2a7ae]">{event.dates}<br />{event.venue}</p>
          <p className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-[0.8125rem]"><span className="dot shrink-0" data-tone="watch" /><span>Doors open in <b className="num whitespace-nowrap font-medium">{span(state.now < event.doors ? event.doors - state.now : 0)}</b></span></p>
        </div>
        <Suspense><Nav /></Suspense>
        <div className="mx-1 mt-5 border-t border-white/10 pt-4"><Me /></div>
      </nav>
    </aside>
  );
}

export function Shell({ font, children }: { font: string; children: React.ReactNode }) {
  return (
    <div className={`cr ${font}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-black">Skip to content</a>
      <Suspense><Side /></Suspense>
      <div className="work"><main id="main" tabIndex={-1} className="desk outline-none">{children}</main></div>
      <Toast />
      <Suspense><ConceptTray /></Suspense>
    </div>
  );
}

export function PageHead({ title, children, aside }: { title: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  return <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-6 pt-1 lg:pt-4"><div className="min-w-0"><h1 className="serif text-[2.25rem] sm:text-[2.75rem]">{title}</h1>{children && <p className="dim mt-2 max-w-2xl text-base">{children}</p>}</div>{aside}</header>;
}
export const Loading = () => <p className="dim py-10">Opening Control Room…</p>;
export function NoAccess({ area }: { area: Area }) {
  const role = useRole();
  return (
    <div className="panel mx-auto mt-10 max-w-xl p-8">
      <p className="label">{areas[area]}</p>
      <h1 className="serif mt-2 text-3xl">This part isn&apos;t open to your role</h1>
      <p className="dim mt-3">You&apos;re signed in as {people[roles[role].person].name}, {roles[role].name.toLowerCase()}. {roles[role].about} If you need something from here, ask {people.layla.name}, the event director.</p>
      <Link href="/control-room" className="btn mt-6">Back to your overview</Link>
    </div>
  );
}

export function Face({ who, size = 28 }: { who: Person; size?: number }) {
  const img = faces[who];
  return <span className="face" style={{ width: size, height: size, fontSize: Math.max(10, size * 0.38) }} aria-hidden="true">{img ? <Image src={img} alt="" fill sizes={`${size * 2}px`} /> : initials(who)}</span>;
}
export const Who = ({ who, note, size = 28 }: { who: Person; note?: string; size?: number }) => <span className="inline-flex min-w-0 items-center gap-2.5"><Face who={who} size={size} /><span className="min-w-0 leading-tight"><span className="block truncate font-semibold">{people[who].name}</span><span className="dim block truncate text-[0.8125rem]">{note ?? people[who].job}</span></span></span>;

export type Tone = "act" | "watch" | "clear" | undefined;
export const taskTone = (t: Task, now: number): Tone => (t.status === "done" ? "clear" : t.status === "blocked" || t.due < now ? "act" : t.due - now < 6 ? "watch" : undefined);
export const TaskPill = ({ t, now }: { t: Task; now: number }) => <span className="pill" data-tone={t.status === "done" ? "clear" : t.status === "blocked" ? "act" : undefined}>{statuses[t.status]}{t.status !== "done" && t.status !== "blocked" && t.due < now ? ", late" : ""}</span>;
export const Meter = ({ value, of, tone, label }: { value: number; of: number; tone?: Tone; label: string }) => <div className="meter" role="img" aria-label={label}><i data-tone={tone} style={{ width: `${Math.min(100, (value / of) * 100)}%` }} /></div>;

/** A panel that slides in from the right with the detail of one thing. */
export function Drawer({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} className="drawer" aria-label={label} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>{open && <div className="p-6 sm:p-7"><div className="mb-4 flex justify-end"><button type="button" className="btn quiet" onClick={onClose}><X className="size-4" aria-hidden="true" />Close</button></div>{children}</div>}</dialog>;
}
/** Opens the thing named in the address, such as ?open=t-led, and keeps the address in step. */
export function useOpen(): [string | null, (id: string | null) => void] {
  const [id, setId] = useState<string | null>(null), asked = useRef(false);
  useEffect(() => { if (asked.current) return; asked.current = true; const q = new URLSearchParams(location.search).get("open"); if (q) queueMicrotask(() => setId(q)); }, []);
  return [id, (next) => { setId(next); history.replaceState(null, "", next ? `?open=${next}` : location.pathname); }];
}
