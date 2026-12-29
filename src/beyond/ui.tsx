"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Bookmark, Menu, X } from "lucide-react";
import { exhibitor, save, shown, when, type Result, type When } from "./logic";
import { show, spaces, type Exhibit, type Space } from "./model";
import { faces, pictures } from "./pictures";
import { speakers } from "./data";
import { ConceptTray } from "./guide";
import { attempt, useDemo, useReady } from "./store";

const bus = typeof window === "undefined" ? null : new EventTarget();
/** Says what just happened, in a line at the foot of the screen that screen readers announce. */
export const flash = (text: string) => bus?.dispatchEvent(new CustomEvent("say", { detail: text }));
/** Runs a change and says how it went. Forms show their own errors next to the field instead. */
export const run = (change: Parameters<typeof attempt>[0]): Result => { const r = attempt(change); flash(r.ok ? r.note ?? "Done." : r.error); return r; };

function Toast() {
  const [text, setText] = useState("");
  useEffect(() => {
    let timer = 0;
    const on = (e: Event) => { setText((e as CustomEvent<string>).detail); clearTimeout(timer); timer = window.setTimeout(() => setText(""), 6500); };
    bus?.addEventListener("say", on);
    return () => { bus?.removeEventListener("say", on); clearTimeout(timer); };
  }, []);
  return <div className="bv-toast no-print" role="status" aria-live="polite">{text && <p key={text}>{text}</p>}</div>;
}

const nav = [["/beyond/explore", "Explore"], ["/beyond/exhibits", "Exhibits"], ["/beyond/programme", "Programme"], ["/beyond/visit", "My visit"]] as const;
export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`display text-[1.3rem] leading-none ${className}`}>Form <span aria-hidden="true">&amp;</span><span className="sr-only">and</span> Future <span className="mono align-top text-[0.6875rem] font-medium tracking-normal">2028</span></span>;
}
function Header() {
  const path = usePathname(), s = useDemo(), ready = useReady(), [open, setOpen] = useState(false), kept = ready ? s.saved.length + s.sessions.length : 0;
  useEffect(() => { if (!open) return; const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); document.addEventListener("keydown", key); document.body.style.overflow = "hidden"; return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; }; }, [open]);
  const here = (href: string) => path === href || path.startsWith(`${href}/`);
  return (
    <header className="bv-head">
      <a href="#main" className="btn small sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-2 focus:z-50">Skip to the content</a>
      <div className="wrap flex h-[3.75rem] items-center justify-between gap-4">
        <Link href="/beyond" aria-label={`${show.name}, home`}><Wordmark /></Link>
        <nav aria-label="Main" className="flex items-center gap-6 max-md:hidden">
          {nav.map(([href, name]) => <Link key={href} href={href} aria-current={here(href) ? "page" : undefined}>{name}{href === "/beyond/visit" && kept > 0 && <span className="mono ml-1.5 rounded-full bg-(--ink) px-1.5 py-0.5 text-[0.6875rem] text-(--white)">{kept}<span className="sr-only"> kept</span></span>}</Link>)}
        </nav>
        <button type="button" className="btn small line md:hidden!" aria-expanded={open} onClick={() => setOpen(true)}><Menu className="size-4" aria-hidden="true" />Menu</button>
      </div>
      {open && (
        <div className="bv-menu md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex items-center justify-between"><Wordmark /><button type="button" className="btn small light" onClick={() => setOpen(false)} autoFocus><X className="size-4" aria-hidden="true" />Close</button></div>
          <nav aria-label="Main" className="mt-8">{nav.map(([href, name]) => <Link key={href} href={href} className="big" onClick={() => setOpen(false)} aria-current={here(href) ? "page" : undefined}>{name}</Link>)}</nav>
          <p className="mono mt-auto pt-8 opacity-80">{show.dates} · {show.where}</p>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-(--ink) text-(--white)">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div><p className="display text-[clamp(2.2rem,5vw,3.6rem)]">Form &amp; Future</p><p className="mt-4 max-w-[22rem] text-white/80">{show.line}. {show.dates}, free to visit, open to everyone with a browser.</p></div>
        <nav aria-label="Visit"><h2 className="mono text-white/70">Visit</h2><ul className="mt-3 grid gap-1.5">{nav.map(([href, name]) => <li key={href}><Link className="link" href={href}>{name}</Link></li>)}</ul></nav>
        <nav aria-label="Taking part"><h2 className="mono text-white/70">Taking part</h2><ul className="mt-3 grid gap-1.5"><li><Link className="link" href="/beyond/exhibitors">Exhibitor sign-in</Link></li><li><Link className="link" href="/beyond#partners">Partners</Link></li><li><Link className="link" href="/beyond/programme#lounge">Networking lounge</Link></li></ul></nav>
        <div><h2 className="mono text-white/70">Help</h2><p className="mt-3 text-white/85">Everything in the 3D exhibition is also in the <Link className="link" href="/beyond/exhibits">list of exhibits</Link>, which works with a keyboard and a screen reader.</p><p className="mt-3 text-white/85">{show.email}</p></div>
      </div>
      <div className="wrap border-t border-white/25 py-5 text-[0.8125rem] leading-snug text-white/75"><p>© 2028 {show.host}. Independent concept project, created by <Link className="link" href="/work/beyond-the-venue">The Event Link</Link>. The studio, the exhibitors, their work and the partners are invented, and the speakers&apos; portraits are AI-generated.</p></div>
    </footer>
  );
}

export function Shell({ font, children }: { font: string; children: React.ReactNode }) {
  return <div className={`bv ${font}`}><Header /><main id="main">{children}</main><Footer /><Toast /><ConceptTray /></div>;
}

/** A still of an exhibit. If there isn't one, the space's colour and the first letter stand in. */
export function Picture({ x, sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw", priority }: { x: Exhibit; sizes?: string; priority?: boolean }) {
  const p = pictures[x.id];
  if (p) return <Image src={p} alt="" sizes={sizes} placeholder="blur" priority={priority} />;
  return <span className="display grid size-full place-items-center text-[5rem]" style={{ background: spaces[x.space].colour, color: spaces[x.space].ink }} aria-hidden="true">{x.title[0]}</span>;
}
export function Keep({ id, title, className = "keep" }: { id: string; title: string; className?: string }) {
  const s = useDemo(), ready = useReady(), on = ready && s.saved.includes(id);
  return <button type="button" className={className} aria-pressed={on} onClick={() => run((st) => save(st, id))}><Bookmark className="size-[1.15rem]" fill={on ? "currentColor" : "none"} aria-hidden="true" /><span className={className === "keep" ? "sr-only" : ""}>{on ? `Saved${className === "keep" ? `: ${title}` : ""}` : `Save${className === "keep" ? ` ${title}` : ""}`}</span></button>;
}
export function SpaceMark({ space, className = "" }: { space: Space; className?: string }) {
  return <span className={`mono inline-flex items-center gap-2 ${className}`}><i className="dot" style={{ background: spaces[space].colour }} aria-hidden="true" />{spaces[space].name}</span>;
}
export function Tile({ x, priority }: { x: Exhibit; priority?: boolean }) {
  const s = useDemo(), e = shown(s, x), m = exhibitor(x.exhibitor);
  return (
    <article className="tile">
      <div className="shot"><Picture x={x} priority={priority} /></div>
      <Keep id={x.id} title={x.title} />
      <div className="p-4 pt-3.5">
        <SpaceMark space={x.space} className="muted" />
        <h3 className="title mt-2 text-[1.375rem]"><Link className="go" href={`/beyond/exhibits/${x.id}`}>{x.title}</Link></h3>
        <p className="mt-0.5 font-medium">{m.name}, {m.city}</p>
        <p className="muted mt-2 text-[0.9375rem] leading-snug">{e.summary}</p>
      </div>
    </article>
  );
}
export function Face({ who, size = 56 }: { who: string; size?: number }) {
  const p = faces[who], name = speakers.find((x) => x.id === who)?.name ?? "";
  if (p) return <Image src={p} alt="" width={size} height={size} sizes={`${size}px`} className="shrink-0 rounded-full object-cover grayscale" style={{ width: size, height: size }} />;
  return <span className="mono grid shrink-0 place-items-center rounded-full bg-(--ink) text-(--white)" style={{ width: size, height: size }} aria-hidden="true">{name.split(" ").map((w) => w[0]).slice(-2).join("")}</span>;
}
const words: Record<When, string> = { live: "On now", soon: "Starting soon", later: "Coming up", past: "Watch again" };
export function Status({ x }: { x: { start: number; minutes: number } }) { const w = when(x); return <span className={`mono badge ${w === "live" ? "live" : ""}`}>{words[w]}</span>; }

/** A labelled input with its hint and its error wired up for screen readers. */
export function Field({ label, hint, error, children, optional }: { label: string; hint?: string; error?: string; optional?: boolean; children: (p: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => React.ReactNode }) {
  const id = useId(), about = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  return <div className="fld"><label htmlFor={id}>{label}{optional && <span className="muted font-normal"> (optional)</span>}</label>{hint && <p id={`${id}-h`} className="hint">{hint}</p>}{children({ id, "aria-describedby": about, "aria-invalid": error ? true : undefined })}{error && <p id={`${id}-e`} className="err">{error}</p>}</div>;
}
export function PageHead({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return <header className="wrap pb-10 pt-12 md:pt-16"><p className="mono muted">{kicker}</p><h1 className="display mt-3 text-[clamp(2.6rem,8vw,6.5rem)]">{title}</h1>{children && <div className="lede mt-5 max-w-[44rem]">{children}</div>}</header>;
}
