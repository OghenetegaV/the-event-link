"use client";
import { ArrowRight, LogIn, Mail, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ConceptGuide } from "./demo-guide";
import { help, venue } from "./model";
import { useDevice, useReady, useSummit } from "./store";
import { Backdrop } from "./ui";

export function Shell({ font, children }: { font: string; children: React.ReactNode }) {
  useEffect(() => { if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/nexus/sw.js", { updateViaCache: "none" }).catch(() => {}); }, []);
  return (
    <div className={`nx flex min-h-dvh flex-col ${font}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-night">Skip to content</a>
      {children}
      <ConceptGuide />
    </div>
  );
}

/** Three slanted bars meeting in an N: the same slant the whole site is drawn with. */
export function Mark({ className = "h-[1.35rem]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 24" className={className} aria-hidden="true">
      <defs><linearGradient id="nx-mark" x1="0" x2="1"><stop stopColor="#25d5d9" /><stop offset="1" stopColor="#3df0a8" /></linearGradient></defs>
      <path d="M0 24 4 0h6L6 24z" fill="#f0f5f2" /><path d="M8 0h6l8 24h-6z" fill="url(#nx-mark)" /><path d="M20 24 24 0h6l-4 24z" fill="#f0f5f2" />
    </svg>
  );
}
const Name = () => <><Mark /> <span className="text-[1.2rem] font-semibold tracking-[-0.03em]">Nexus<span className="font-normal text-ash"> Summit</span></span></>;

const links = [["/nexus/programme", "Programme"], ["/nexus/speakers", "Speakers"], ["/nexus/visit", "Venue"], ["/nexus/partners", "Partners"]];
export function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const check = () => setSolid(window.scrollY > 12);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return (
    <header className="site-header no-print" data-solid={solid || undefined}>
      <div className="page flex h-full items-center justify-between gap-4">
        <Link href="/nexus" className="flex min-h-11 items-center gap-2.5 whitespace-nowrap"><Name /><span className="sr-only">, home</span></Link>
        <Suspense fallback={<Nav path="" />}><HereNav /></Suspense>
      </div>
    </header>
  );
}
const HereNav = () => <Nav path={usePathname()} />;
function Nav({ path }: { path: string }) {
  const { me } = useDevice();
  const mine = useReady() && !!me;
  const menu = useRef<HTMLDialogElement>(null);
  const shut = () => menu.current?.close();
  return (
    <>
      <nav aria-label="Summit" className="max-lg:hidden">
        <ul className="segs">
          {links.map(([href, name]) => <li key={href}><Link href={href} aria-current={path.startsWith(href) ? "page" : undefined} className="nav-link">{name}</Link></li>)}
        </ul>
      </nav>
      <div className="flex items-center gap-1.5">
        <Link href="/nexus/programme#find" aria-label="Search the programme" className="icon-btn max-lg:hidden"><Search className="size-[1.05rem]" aria-hidden="true" /></Link>
        <a href={`mailto:${help.email}`} aria-label="Email the help desk" className="icon-btn max-lg:hidden"><Mail className="size-[1.05rem]" aria-hidden="true" /></a>
        <Link href="/nexus/me" aria-label="Sign in to My summit" className="icon-btn max-lg:hidden"><LogIn className="size-[1.05rem]" aria-hidden="true" /></Link>
        <Link href={mine ? "/nexus/me" : "/nexus/register"} className="btn small whitespace-nowrap max-[22rem]:hidden!">{mine ? "My summit" : "Register"}</Link>
        <button type="button" aria-label="Menu" onClick={() => menu.current?.showModal()} className="icon-btn lg:hidden"><Menu className="size-5" aria-hidden="true" /></button>
      </div>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="page flex min-h-full flex-col pb-10">
          <div className="flex h-(--header) items-center justify-between">
            <span className="flex items-center gap-2.5"><Name /></span>
            <button type="button" aria-label="Close the menu" onClick={shut} className="icon-btn"><X className="size-5" aria-hidden="true" /></button>
          </div>
          <ul className="mt-8 border-b border-edge">
            {links.map(([href, name], n) => <li key={href}><Link href={href} onClick={shut} aria-current={path.startsWith(href) ? "page" : undefined} className="menu-link">{name}<span className="eyebrow" aria-hidden="true">0{n + 1}</span></Link></li>)}
          </ul>
          <ul className="mt-6 grid gap-1 muted">
            {[["/nexus/me", "My summit"], ["/nexus/speaker", "Speaker portal"], ["/nexus/partner", "Partner portal"]].map(([h, t]) => <li key={h}><Link href={h} onClick={shut} className="inline-flex min-h-11 items-center hover:text-frost">{t}</Link></li>)}
          </ul>
          <div className="mt-auto pt-10">
            <p className="eyebrow">12–14 October 2027<br />{venue.name}, London</p>
            <Link href={mine ? "/nexus/me" : "/nexus/register"} onClick={shut} className="btn mt-5 w-full">{mine ? "My summit" : "Register"}<ArrowRight className="go size-4" aria-hidden="true" /></Link>
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Only for things that can't wait, such as a closed entrance. */
export function Urgent() {
  const { notices } = useSummit();
  const top = notices[0];
  if (!top?.urgent) return null;
  return <div role="status" className="no-print relative z-40 bg-frost text-night"><p className="page py-2.5 text-[0.95rem]"><strong>{top.title}.</strong> {top.text}</p></div>;
}

const columns: [string, string[][]][] = [
  ["The summit", [["/nexus/programme", "Programme"], ["/nexus/speakers", "Speakers"], ["/nexus/visit", "Venue and travel"], ["/nexus/partners", "Partners"], ["/nexus/register", "Register"]]],
  ["Taking part", [["/nexus/me", "My summit"], ["/nexus/speaker", "Speaker portal"], ["/nexus/partner", "Partner portal"], ["/nexus/control", "Organizer sign-in"]]],
];
export function Footer() {
  return (
    <footer className="stage no-print mt-auto overflow-hidden border-t border-edge">
      <Backdrop centre />
      <div className="page grid gap-x-10 gap-y-12 pb-16 pt-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:pt-20">
        <div>
          <p className="flex items-center gap-2.5"><Name /></p>
          <p className="mt-6 text-lg leading-snug">12–14 October 2027</p>
          <p className="mt-1 muted">{venue.name}<br />{venue.area}</p>
          <Link href="/nexus/register" className="btn mt-7">Register<ArrowRight className="go size-4" aria-hidden="true" /></Link>
        </div>
        {columns.map(([title, items]) => (
          <nav key={title} aria-label={title}>
            <p className="eyebrow">{title}</p>
            <ul className="mt-4">{items.map(([h, t]) => <li key={h}><Link href={h} className="inline-flex min-h-10 items-center text-ash transition-colors hover:text-frost">{t}</Link></li>)}</ul>
          </nav>
        ))}
        <div>
          <p className="eyebrow">Help desk</p>
          <p className="mt-4"><a className="link" href={`tel:${help.phone.replaceAll(" ", "")}`}>{help.phone}</a></p>
          <p className="mt-1"><a className="link" href={`mailto:${help.email}`}>{help.email}</a></p>
          <p className="mt-4 text-[0.95rem] muted">Every day from 08:00 to 18:00 during the summit, and by phone if you have no internet where you are.</p>
        </div>
      </div>
      <div className="relative border-t border-edge bg-night/70">
        <div className="page flex flex-wrap justify-between gap-x-10 gap-y-2 py-6 text-sm muted max-sm:pb-20">
          <p>© 2027 Nexus Global Events</p>
          <p className="max-w-3xl">An independent concept project, created by <Link href="/work/nexus-summit" className="link">The Event Link</Link>. The summit, its venue, people and companies are fictional, and the portraits are AI-generated.</p>
        </div>
      </div>
    </footer>
  );
}
