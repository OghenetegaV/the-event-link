"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { qrPath } from "@/lib/qr";
import { sample, token } from "./guests";
import { END, goOffline, isOffline, reconnect, scan } from "./logic";
import { doors } from "./model";
import { PIN, resetDemo, setDevice, storageBlocked, update, useDemo, useDevice, useReady } from "./store";

/** Passes a visitor can "hold up" without owning a second phone. Each one is a real code from the sample guest list. */
export const passes = [
  { key: "nominee", text: token(sample.valid.code), name: sample.valid.name, about: "A nominee who hasn't arrived yet." },
  { key: "vip", text: token(sample.vip.code), name: sample.vip.name, about: "A VIP, with a note for the door team." },
  { key: "used", text: token(sample.used.code), name: sample.used.name, about: "Already used at door B earlier tonight." },
  { key: "copied", text: `EP27.${sample.media.code}.XXXX`, name: "A copied pass", about: "A screenshot that's been altered." },
  { key: "cancelled", text: token(sample.cancelled.code), name: sample.cancelled.name, about: "Cancelled and replaced before the night." },
  { key: "guest", text: token(sample.general.code), name: sample.general.name, about: "An ordinary guest. Try him at the VIP lounge." },
];
const Mini = ({ text }: { text: string }) => { const { d, size } = qrPath(text); return <svg className="qr" viewBox={`0 0 ${size} ${size}`} aria-hidden="true" shapeRendering="crispEdges"><path d={d} fill="#0b0d10" /></svg>; };
export const present = (text: string) => window.dispatchEvent(new CustomEvent("ep-present", { detail: text }));

/** One small panel in the corner holds everything about the concept, so the product's own screens can read like the real thing. */
export function ConceptTray() {
  const path = usePathname(), router = useRouter(), ready = useReady(), s = useDemo(), d = useDevice();
  const atDoor = path === "/entrypoint/door";
  const [choice, setOpen] = useState<boolean | null>(null);
  if (!ready) return null;
  // On the door screen, on a screen with room for it, the sample passes start within reach.
  const open = choice ?? (atDoor && matchMedia("(min-width: 80rem)").matches);
  const off = isOffline(s, d.door), over = s.clock >= END;
  const show = (text: string) => { if (atDoor) present(text); else { sessionStorage.setItem("ep-present", text); router.push("/entrypoint/door"); } if (!matchMedia("(min-width: 64rem)").matches) setOpen(false); };
  if (!open) return <div className="ep-tray no-print"><button type="button" className="pill" onClick={() => setOpen(true)} aria-expanded="false">Concept<span className="max-sm:hidden font-normal opacity-80">sample passes</span></button></div>;
  return (
    <aside className="ep-tray no-print" aria-label="About this concept">
      <div className="sheet">
        <div className="flex items-start justify-between gap-3 p-4 pb-2"><p className="text-sm leading-snug"><b>Independent concept project</b>, created by The Event Link. The guests and the evening are invented.</p><button type="button" className="act shrink-0" onClick={() => setOpen(false)} aria-expanded="true">Close</button></div>
        <div className="px-2 pb-1">
          <h2 className="px-2 pt-2 text-[0.8125rem] font-semibold uppercase tracking-wider text-white/70">Hold a pass up to the scanner</h2>
          <ul className="mt-1">{passes.map((p) => <li key={p.text}><button type="button" className="sample" onClick={() => show(p.text)}><Mini text={p.text} /><span><b className="block text-sm">{p.name}</b><span className="block text-[0.8125rem] leading-snug text-white/75">{p.about}</span></span></button></li>)}</ul>
        </div>
        <div className="border-t border-white/12 p-4">
          <h2 className="text-[0.8125rem] font-semibold uppercase tracking-wider text-white/70">When the signal drops</h2>
          <ol className="mt-2 grid gap-2 text-[0.8125rem] leading-snug text-white/85">
            <li className="flex flex-wrap items-center gap-2"><span>1.</span><button type="button" className="act" onClick={() => update((x) => (off ? reconnect(x, d.door).state : goOffline(x, d.door)))}>{off ? "Bring this door's signal back" : "Cut this door's signal"}</button></li>
            <li className="flex flex-wrap items-center gap-2"><span>2.</span><button type="button" className="act" onClick={() => update((x) => scan(x, d.door === "main-b" ? "main-a" : "main-b", token(sample.offline.code), "Door team").state)}>Let {sample.offline.name.split(" ")[0]} in at {d.door === "main-b" ? "door A" : "door B"}</button></li>
            <li className="flex flex-wrap items-center gap-2"><span>3.</span><button type="button" className="act" onClick={() => show(token(sample.offline.code))}>Show {sample.offline.name.split(" ")[0]}&apos;s pass here</button></li>
            <li>4. Bring the signal back, then open Supervisor.</li>
          </ol>
        </div>
        <div className="border-t border-white/12 p-4">
          <h2 className="text-[0.8125rem] font-semibold uppercase tracking-wider text-white/70">Every screen</h2>
          <p className="mt-2 flex flex-wrap gap-2"><Link className="act" href="/entrypoint/door">Door</Link><Link className="act" href="/entrypoint/supervisor">Supervisor</Link><Link className="act" href="/entrypoint/live">Operations</Link><Link className="act" href={`/entrypoint/pass/${sample.valid.code}`}>A guest&apos;s pass</Link></p>
          <p className="mt-3 text-[0.8125rem] leading-snug text-white/75">The supervisor PIN is <b className="font-mono text-white">{PIN}</b>. You&apos;re working {doors[d.door].name}. With a second phone, open a guest&apos;s pass on it and scan it with this one&apos;s camera.</p>
          <p className="mt-3 flex flex-wrap gap-2"><button type="button" className="act" onClick={() => setDevice({ paused: !d.paused })}>{over ? "The evening has ended" : d.paused ? "Let the evening carry on" : "Hold the evening here"}</button><button type="button" className="act" onClick={() => { resetDemo(); router.refresh(); }}>Start the evening again</button></p>
          <p className="mt-3 text-[0.75rem] leading-snug text-white/65">Everything you change stays in this browser. No real guest data is used, and nothing is sent anywhere.{storageBlocked() && " This browser won't save changes, so they'll be gone when you close the tab."}</p>
        </div>
      </div>
    </aside>
  );
}
