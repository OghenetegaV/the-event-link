"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";
import { DemoBar } from "./demo-guide";
import { planner } from "./model";
import { setDevice, useDevice, useReady } from "./store";

/** What every page shares. Guest pages and the planner's workspace add their own headers. */
export function Shell({ fonts, children }: { fonts: string; children: React.ReactNode }) {
  const device = useDevice();
  const ready = useReady();
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/ever-after/sw.js", { updateViaCache: "none" }).catch(() => {});
  }, []);
  return (
    <div className={`ea flex min-h-dvh flex-col ${fonts}`} data-large={(ready && device.large) || undefined}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-white focus:px-4 focus:py-3">Skip to content</a>
      <DemoBar />
      {children}
    </div>
  );
}

export function GuestHeader() {
  const device = useDevice();
  return (
    <header className="no-print border-b border-rule bg-lily">
      <div className="page flex flex-wrap items-center justify-between gap-x-8 py-2">
        <Link href="/ever-after" className="display py-2 text-2xl leading-none" aria-label="Amara and Daniel, home">A <span className="amp">&amp;</span> D</Link>
        <button type="button" onClick={() => setDevice({ large: !device.large })} className="min-h-11 px-2 text-sm font-semibold sm:order-last">{device.large ? "Smaller text" : "Larger text"}</button>
        <nav aria-label="Wedding" className="-mx-2 w-[calc(100%+1rem)] sm:mx-0 sm:ml-auto sm:w-auto">
          <Suspense fallback={<Links path="" />}><CurrentLinks /></Suspense>
        </nav>
      </div>
    </header>
  );
}
const CurrentLinks = () => <Links path={usePathname()} />;
function Links({ path }: { path: string }) {
  const { mine } = useDevice();
  const links = [
    ["/ever-after/story", "Our story"],
    ["/ever-after/celebration", "Celebration"],
    ["/ever-after/travel", "Travel"],
    [mine ? `/ever-after/i/${mine}` : "/ever-after/rsvp", "Invitation"],
  ];
  return (
    <ul className="flex flex-wrap justify-between sm:gap-3">
      {links.map(([href, label]) => {
        const here = path === href || (label === "Invitation" && (path.startsWith("/ever-after/i/") || path === "/ever-after/rsvp"));
        return <li key={label}><Link href={href} aria-current={here ? "page" : undefined} className="flex min-h-11 items-center whitespace-nowrap px-2 text-[0.95rem] font-medium decoration-bloom decoration-2 underline-offset-8 hover:underline aria-[current]:underline">{label}</Link></li>;
      })}
    </ul>
  );
}

export function Footer({ guest = false }: { guest?: boolean }) {
  return (
    <footer className="no-print bg-aloe text-white">
      <div className="page flex flex-wrap items-end justify-between gap-8 py-12">
        {guest && (
          <p>
            Can&apos;t find something, or no internet where you are?<br />
            Call or text {planner.name}, our planner: <a className="link" href={`tel:${planner.phone.replaceAll(" ", "")}`}>{planner.phone}</a>
            <span className="block text-sm text-[#c9d6cf]">A sample number set aside for fiction. It doesn&apos;t connect.</span>
          </p>
        )}
        <p className="text-sm text-[#c9d6cf]">
          The Ever After is an independent concept project, created by <Link href="/work/the-ever-after" className="link text-white">The Event Link</Link>.
          <br />The couple, their guests and the businesses are fictional.
          <br /><Link href="/ever-after/credits" className="link">Picture and map credits</Link>
        </p>
      </div>
    </footer>
  );
}
