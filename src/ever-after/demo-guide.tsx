"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { when } from "./format";
import { showCode } from "./logic";
import { samples } from "./seed";
import { resetDemo, setDevice, storageBlocked, useDevice, useReady, useWedding } from "./store";

export function DemoBar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  const device = useDevice();
  const ready = useReady();
  const { outbox } = useWedding();
  const [cleared, setCleared] = useState(false);
  return (
    <>
      <aside aria-label="About this demo" className="no-print bg-aloe text-white">
        <div className="page flex items-center justify-between gap-4 py-1 text-sm">
          <p className="leading-snug">Independent concept project<span className="max-sm:hidden">, created by The Event Link</span></p>
          <button type="button" onClick={() => { setCleared(false); dialog.current?.showModal(); }} className="min-h-11 shrink-0 font-semibold underline underline-offset-4">Demo guide</button>
        </div>
      </aside>
      {ready && storageBlocked() && <p role="status" className="page bg-shell py-3 text-sm">Your browser isn&apos;t saving data, so this demo will forget your changes when you close the page.</p>}
      <dialog ref={dialog} aria-labelledby="guide-title" className="w-[min(94vw,46rem)] max-h-[90dvh] overflow-y-auto" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="p-6 sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <h2 id="guide-title" className="h2">Try it as a guest, then as the planner</h2>
            <button type="button" onClick={close} className="link min-h-11 shrink-0">Close</button>
          </div>
          <p className="mt-4">Every guest here is invented. Anything you change stays in this browser, and no real messages are sent.</p>

          <h3 className="h3 mt-8">Open an invitation</h3>
          <ul className="mt-3 divide-y divide-rule border-y border-rule">
            {samples.map((s) => (
              <li key={s.code}>
                <Link href={`/ever-after/i/${s.code}`} onClick={close} className="group flex min-h-14 flex-wrap items-baseline gap-x-4 py-3">
                  <span className="display text-xl group-hover:underline">{s.who}</span>
                  <span className="text-sm text-moss">{s.about}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-moss">Or type a code yourself: {showCode(samples[0].code)} belongs to Folake, and FKB3H-6RTVC is an old link that has been replaced.</p>

          <h3 className="h3 mt-8">Then switch sides</h3>
          <p className="mt-2">Reply as a guest, then see it arrive in the planner&apos;s workspace.</p>
          <Link href="/ever-after/planner" onClick={close} className="btn mt-4">Open the planner&apos;s workspace</Link>

          <h3 className="h3 mt-8">Messages this demo would have sent</h3>
          {outbox.length === 0 ? <p className="mt-2 text-moss">None yet. Send a reply or ask for a lost link, and the message will appear here.</p> : (
            <ul className="mt-3 max-h-72 divide-y divide-rule overflow-y-auto border-y border-rule text-sm" tabIndex={0} aria-label="Demo messages">
              {outbox.slice(0, 30).map((m) => (
                <li key={m.id} className="py-3">
                  <p className="font-semibold">{m.subject}</p>
                  <p className="text-moss">To {m.to}, {when(m.at)}</p>
                  <p className="mt-1">{m.body}</p>
                  {m.code && <Link href={`/ever-after/i/${m.code}`} onClick={close} className="link">Open the link inside</Link>}
                </li>
              ))}
            </ul>
          )}

          <h3 className="h3 mt-8">Make things go wrong</h3>
          <label className="choice mt-3"><input type="checkbox" checked={device.offline} onChange={(e) => setDevice({ offline: e.target.checked })} /> <span>Pretend this phone has no internet</span></label>
          <button type="button" className="link mt-5 min-h-11" onClick={() => { resetDemo(); setCleared(true); }}>Start the demo again from the beginning</button>
          <p role="status" className="font-semibold">{cleared && "Done. Everything is back to how it started."}</p>
        </div>
      </dialog>
    </>
  );
}
