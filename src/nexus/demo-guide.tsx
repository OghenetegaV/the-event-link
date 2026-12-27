"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { when } from "./format";
import { basePeople } from "./people";
import { moments, resetDemo, setDevice, setMoment, storageBlocked, useDevice, useReady, useSummit, type Moment } from "./store";

const maya = basePeople[0];
const roles = [
  { name: "Maya, an attendee", about: "Her plan has a clash in it, and one of her sessions has moved.", href: "/nexus/me", set: { me: maya.id } },
  { name: "Kwabena, a speaker", about: "He still owes the team his slides, and his workshop is full.", href: "/nexus/speaker", set: { speaker: "osei" } },
  { name: "Bramble Robotics, on stand E01", about: "Add a visitor they've met, with that visitor's permission or without it.", href: "/nexus/partner", set: { company: "bramble" } },
  { name: "Northgrid, a sponsor", about: "They've used every one of their 14 places.", href: "/nexus/partner", set: { company: "northgrid" } },
  { name: "The organizer", about: "One talk has outgrown its room. Move it, and see who's told. A real control panel would sit behind a sign-in.", href: "/nexus/control", set: {} },
];
/** The site itself never mentions these. They're here so a visitor can try every door. */
const codes = [
  [maya.code, "Maya's pass. Opens My summit, and it's the code an exhibitor types to add her."],
  ["VIP-NEXUS27", "A VIP invitation. Registers a VIP guest straight away."],
  ["SPK-OSEI", "Kwabena's speaker letter. Works in the speaker portal and when registering."],
  ["SPN-FERNB", "A sponsor with places left. SPN-NORTH has used all of theirs."],
  ["EXH-BRAMB", "Bramble Robotics' stand team. Works in the partner portal and when registering."],
];

/** One small button in the corner. Everything about the concept lives behind it, so the summit's own pages can read like the real thing. */
export function ConceptGuide() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  const router = useRouter();
  const device = useDevice();
  const ready = useReady();
  const { outbox } = useSummit();
  const [cleared, setCleared] = useState(false);
  return (
    <>
      <button type="button" className="guide-pill no-print" onClick={() => { setCleared(false); dialog.current?.showModal(); }}>Concept<span className="max-sm:sr-only"> by The Event Link</span><span className="sr-only">: open the guide</span></button>
      {ready && storageBlocked() && <p role="status" className="fixed inset-x-0 top-0 z-50 bg-frost px-4 py-2 text-center text-sm text-night">Your browser isn&apos;t saving data, so your changes will be forgotten when you close this page.</p>}
      <dialog ref={dialog} aria-labelledby="guide-title" className="max-h-[90dvh] w-[min(94vw,46rem)] overflow-y-auto" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="p-6 sm:p-10">
          <div className="flex items-start justify-between gap-4"><p className="eyebrow pt-3">Concept guide</p><button type="button" onClick={close} className="link min-h-11 shrink-0">Close</button></div>
          <h2 id="guide-title" className="h2 mt-2">One summit, five points of view</h2>
          <p className="mt-4 muted">Nexus Summit is an independent concept project, created by The Event Link. Everyone in it is invented, your changes stay in this browser, and no real messages are sent. Please don&apos;t type your real details.</p>
          <p className="mt-3"><Link href="/work/nexus-summit" className="link" onClick={close}>Read the case study</Link></p>
          <h3 className="h3 mt-10">Be somebody</h3>
          <ul className="mt-3 border-b border-edge">
            {roles.map((r) => (
              <li key={r.name} className="border-t border-edge">
                <button type="button" className="group w-full py-3.5 text-left" onClick={() => { setDevice(r.set); close(); router.push(r.href); }}>
                  <span className="block font-semibold group-hover:underline">{r.name}</span><span className="muted">{r.about}</span>
                </button>
              </li>
            ))}
          </ul>
          <h3 className="h3 mt-10">Codes to try</h3>
          <dl className="mt-3 border-b border-edge">
            {codes.map(([code, what]) => <div key={code} className="grid gap-x-6 border-t border-edge py-3 sm:grid-cols-[9rem_1fr]"><dt className="time select-all">{code}</dt><dd className="muted">{what}</dd></div>)}
          </dl>
          <h3 className="h3 mt-10">Choose the moment</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Moment">
            {(Object.keys(moments) as Moment[]).map((m) => <label key={m} className="choice"><input type="radio" name="moment" checked={device.moment === m} onChange={() => setMoment(m)} /> {moments[m].name}</label>)}
          </div>
          <h3 className="h3 mt-10">Make something go wrong</h3>
          <label className="choice mt-3"><input type="checkbox" checked={device.offline} onChange={(e) => setDevice({ offline: e.target.checked })} /> Pretend this device has no internet</label>
          <h3 className="h3 mt-10">Messages the summit would have sent</h3>
          {outbox.length === 0 ? <p className="mt-2 muted">None yet. Register, or move a session as the organizer, and they&apos;ll appear here.</p> : (
            <ul className="mt-3 max-h-80 overflow-y-auto border-b border-edge" tabIndex={0} aria-label="Messages">
              {outbox.slice(0, 25).map((m) => (
                <li key={m.id} className="border-t border-edge py-3"><p className="font-semibold">{m.subject}</p><p className="text-sm muted">To {m.to}, {when(m.at)}</p><p className="mt-1">{m.body}</p>{m.href && <Link href={m.href} onClick={close} className="link">Open the link inside</Link>}</li>
              ))}
            </ul>
          )}
          <button type="button" className="link mt-8 min-h-11" onClick={() => { resetDemo(); setCleared(true); }}>Start again from the beginning</button>
          <p role="status" className="font-semibold">{cleared && "Done. Everything is back to how it started."}</p>
        </div>
      </dialog>
    </>
  );
}
