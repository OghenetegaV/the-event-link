"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { qrPath } from "@/lib/qr";
import { ConceptTray } from "./guide";
import { reviews } from "./logic";
import { categories, clockText, event, type Guest } from "./model";
import { PIN, setDevice, useDemo, useDevice, useEvening, useReady } from "./store";

export function Shell({ font, children }: { font: string; children: React.ReactNode }) {
  useEvening();
  return (
    <div className={`ep flex min-h-dvh flex-col ${font}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-black">Skip to content</a>
      {children}
      <Suspense><ConceptTray /></Suspense>
    </div>
  );
}

/** A doorway with someone going through it. */
export const Mark = ({ className = "size-8" }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true"><rect width="32" height="32" rx="8" fill="#d7ff3f" /><path d="M11 8H8v16h3M21 8h3v16h-3" fill="none" stroke="#0b0d10" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M12.5 16h7m-2.8-3.2L19.9 16l-3.2 3.2" fill="none" stroke="#0b0d10" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

function Nav() {
  const path = usePathname(), s = useDemo(), ready = useReady(), open = ready ? reviews(s).filter((r) => !r.done).length : 0;
  const item = (href: string, text: string, extra?: React.ReactNode) => <Link href={href} aria-current={path.startsWith(href) ? "page" : undefined} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-[0.9375rem] font-semibold text-white/75 hover:text-white aria-[current]:bg-white/12 aria-[current]:text-white">{text}{extra}</Link>;
  return <nav aria-label="Screens" className="flex items-center gap-0.5">{item("/entrypoint/door", "Door")}{item("/entrypoint/supervisor", "Supervisor", open > 0 && <span className="grid min-w-5.5 place-items-center rounded-full bg-(--wait) px-1.5 text-xs font-bold text-black"><span className="sr-only">waiting: </span>{open}</span>)}{item("/entrypoint/live", "Operations")}</nav>;
}
export function Clock({ className = "" }: { className?: string }) {
  const s = useDemo(), ready = useReady();
  return <time className={`mono ${className}`} suppressHydrationWarning>{ready ? clockText(s.clock) : "19:06"}</time>;
}
/** The black strip across the top of every staff screen. */
export function TopBar() {
  return (
    <header className="bar no-print">
      <div className="page flex flex-wrap items-center gap-x-5 gap-y-1 py-2.5">
        <Link href="/entrypoint" className="flex items-center gap-2.5 py-1"><Mark /><span className="text-lg font-bold tracking-tight">EntryPoint</span></Link>
        <p className="label max-md:hidden">{event.name} / {event.venue}</p>
        <div className="ml-auto flex items-center gap-3"><Suspense><Nav /></Suspense><Clock className="rounded-lg bg-white/10 px-2.5 py-1.5 text-[0.9375rem] font-semibold max-sm:hidden" /></div>
      </div>
    </header>
  );
}

export function Qr({ text, className = "", label }: { text: string; className?: string; label?: string }) {
  const { d, size } = qrPath(text);
  return <svg viewBox={`-2 -2 ${size + 4} ${size + 4}`} className={`qr ${className}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} shapeRendering="crispEdges"><rect x="-2" y="-2" width={size + 4} height={size + 4} fill="#fff" /><path d={d} fill="#0b0d10" /></svg>;
}
export const CategoryChip = ({ g }: { g: Guest }) => <span className={`chip ${g.category === "vip" ? "gold" : ""}`}>{categories[g.category].name}</span>;

/** Asks for the supervisor PIN once per device, then carries on with what they were doing. */
export function usePin() {
  const dialog = useRef<HTMLDialogElement>(null), next = useRef<() => void>(null);
  const { supervisor } = useDevice();
  const [bad, setBad] = useState(false);
  const ask = (then: () => void) => { if (supervisor) return then(); next.current = then; setBad(false); dialog.current?.showModal(); };
  const element = (
    <dialog ref={dialog} aria-labelledby="pin-title" onClose={() => { next.current = null; }}>
      <form className="grid gap-5 p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); const pin = new FormData(e.currentTarget).get("pin"); if (pin !== PIN) return setBad(true); const go = next.current; setDevice({ supervisor: true }); dialog.current?.close(); e.currentTarget.reset(); go?.(); }}>
        <div><h2 id="pin-title" className="text-2xl">Supervisor PIN</h2><p className="mt-2 dim">This step needs a supervisor. Hand them the device, or ask them to type their PIN.</p></div>
        <div><label htmlFor="pin" className="name">PIN</label><input id="pin" name="pin" type="password" inputMode="numeric" autoComplete="off" required maxLength={8} className="field mono tracking-[0.4em]" aria-invalid={bad} aria-describedby={bad ? "pin-bad" : undefined} />{bad && <p id="pin-bad" role="alert" className="error mt-2">That PIN isn&apos;t right. Try again.</p>}</div>
        <div className="flex flex-wrap gap-3"><button className="btn">Continue</button><button type="button" className="btn ghost" onClick={() => dialog.current?.close()}>Cancel</button></div>
      </form>
    </dialog>
  );
  return { ask, element };
}

/** Collects the reason for something that goes on the record. */
export function useReason() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [job, setJob] = useState<{ title: string; about: string; action: string; run: (reason: string) => string | null } | null>(null);
  const [error, setError] = useState("");
  const ask = (j: NonNullable<typeof job>) => { setJob(j); setError(""); dialog.current?.showModal(); };
  const element = (
    <dialog ref={dialog} aria-labelledby="why-title">
      {job && <form className="grid gap-5 p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); const problem = job.run(String(new FormData(e.currentTarget).get("why") ?? "")); if (problem) return setError(problem); e.currentTarget.reset(); dialog.current?.close(); }}>
        <div><h2 id="why-title" className="text-2xl">{job.title}</h2><p className="mt-2 dim">{job.about}</p></div>
        <div><label htmlFor="why" className="name">Reason</label><textarea id="why" name="why" rows={2} className="field" aria-invalid={!!error} aria-describedby={error ? "why-bad" : undefined} />{error && <p id="why-bad" role="alert" className="error mt-2">{error}</p>}</div>
        <div className="flex flex-wrap gap-3"><button className="btn">{job.action}</button><button type="button" className="btn ghost" onClick={() => dialog.current?.close()}>Cancel</button></div>
      </form>}
    </dialog>
  );
  return { ask, element };
}
