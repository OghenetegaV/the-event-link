"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { qrPath } from "@/lib/qr";
import { clock, longDay } from "./format";
import { NoInvitation, useInvitation } from "./invitation";
import { goingTo, guestName, list, passRef } from "./logic";
import { useWedding } from "./store";

export function PassScreen() {
  const found = useInvitation();
  const state = useWedding();
  const [big, setBig] = useState(false);
  const invitation = found.status === "found" ? found.invitation : null;
  const ref = invitation ? passRef(invitation) : "";
  const qr = useMemo(() => qrPath(ref || "-"), [ref]);

  // Keeps the screen awake while the code is being shown. Not every browser can, and that's fine.
  useEffect(() => {
    if (!big) return;
    let lock: { release: () => Promise<void> } | undefined;
    const hold = () => { if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").then((l) => { lock = l; }).catch(() => {}); };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setBig(false);
    hold();
    document.addEventListener("visibilitychange", hold);
    addEventListener("keydown", key);
    return () => { document.removeEventListener("visibilitychange", hold); removeEventListener("keydown", key); lock?.release().catch(() => {}); };
  }, [big]);

  if (!invitation) return <NoInvitation replaced={found.status === "replaced"} />;
  const guests = invitation.guests.filter((g) => goingTo(invitation, g).length);
  const home = `/ever-after/i/${invitation.code}`;
  if (!guests.length)
    return (
      <div className="page py-16"><h1 className="h1">{invitation.reply ? "You don't need a pass" : "Your pass is nearly ready"}</h1><p className="mt-5 max-w-xl text-lg">{invitation.reply ? "You've told us you can't come. If that changes, update your reply and your pass will appear here." : "Send your reply first, and your pass will appear here straight away."}</p><Link href={invitation.reply ? home : `${home}/reply`} className="btn mt-8">{invitation.reply ? "Back to your invitation" : "Reply to your invitation"}</Link></div>
    );
  const first = state.events.find((e) => guests.some((g) => goingTo(invitation, g).includes(e.id)))!;
  const code = (
    <svg viewBox={`-3 -3 ${qr.size + 6} ${qr.size + 6}`} role="img" aria-label={`QR code for your pass, ${ref}`} className="w-full bg-white" shapeRendering="crispEdges"><path d={qr.d} fill="#000" /></svg>
  );
  if (big)
    return (
      <div role="dialog" aria-modal="true" aria-label="Entry pass, full screen" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-white p-5 text-center text-black">
        <p className="display text-3xl">{list(guests.map((g) => guestName(invitation, g)))}</p>
        <div className="w-[min(86vw,62dvh)]">{code}</div>
        <p className="text-2xl font-semibold tracking-wider">{ref}</p>
        <button type="button" autoFocus className="btn" onClick={() => setBig(false)}>Close</button>
      </div>
    );
  return (
    <div className="bg-shell">
      <div className="page py-10 sm:py-16">
        <article className="postcard mx-auto grid max-w-3xl gap-8 p-6 sm:p-10 md:grid-cols-[1.2fr_1fr]">
          <div>
            <h1 className="h2">{list(guests.map((g) => guestName(invitation, g)))}</h1>
            <p className="mt-2">Guest{guests.length > 1 && "s"} of Amara and Daniel</p>
            <dl className="mt-7 space-y-4">
              <div><dt className="text-moss">First for you</dt><dd className="font-semibold">{first.name}, {longDay(first.start)} at {clock(first.start)}</dd></div>
              <div><dt className="text-moss">Where</dt><dd className="font-semibold">{first.place}, {first.area}</dd></div>
              <div><dt className="text-moss">Arriving at the ceremony</dt><dd className="font-semibold">Follow the lanterns from the gate. Show this at the garden entrance, or just give your name.</dd></div>
            </dl>
          </div>
          <div className="text-center">
            <div className="border border-rule">{code}</div>
            <p className="mt-3 text-lg font-semibold tracking-wider">{ref}</p>
            <button type="button" className="btn no-print mt-4 w-full" onClick={() => setBig(true)}>Show full screen</button>
          </div>
        </article>
        <div className="no-print mx-auto mt-6 max-w-3xl">
          <p>Once you&apos;ve opened this page, it&apos;s kept on your phone and works without internet. A flat battery is fine too, because the door team can find you by name.</p>
          <div className="mt-2 flex flex-wrap gap-x-6"><button type="button" className="link min-h-11" onClick={() => print()}>Print this pass</button><Link href={home} className="link inline-flex min-h-11 items-center">Back to your invitation</Link></div>
        </div>
      </div>
    </div>
  );
}
