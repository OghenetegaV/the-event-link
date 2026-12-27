"use client";

import { useState } from "react";

export type DemoGuest = { id: string; name: string; type: string; qr: { d: string; size: number } };

const agencies = [
  { name: "Northgate Events", color: "#1f5fbf" },
  { name: "Marigold & Co", color: "#b3361f" },
  { name: "Studio Alder", color: "#5b3a8c" },
];

export function DoorDemo({ guests }: { guests: DemoGuest[] }) {
  const [agency, setAgency] = useState(agencies[0]);
  const [selected, setSelected] = useState(guests[2].id);
  const [arrived, setArrived] = useState<string[]>([guests[0].id, guests[1].id]);

  const guest = guests.find((g) => g.id === selected)!;
  const isIn = arrived.includes(guest.id);
  const toggle = () => setArrived(isIn ? arrived.filter((id) => id !== guest.id) : [...arrived, guest.id]);

  return (
    <section aria-label="Check-in demo" className="text-navy">
      <div role="group" aria-label="Choose whose branding to show" className="mb-4 flex flex-wrap gap-2">
        {agencies.map((a) => (
          <button
            key={a.name}
            type="button"
            aria-pressed={a.name === agency.name}
            onClick={() => setAgency(a)}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/60 px-4 text-sm font-semibold text-white aria-pressed:bg-white aria-pressed:text-navy"
          >
            <span className="size-3 rounded-full ring-1 ring-white/70" style={{ background: a.color }} />
            {a.name}
          </button>
        ))}
      </div>

      <div className="grid overflow-hidden rounded-2xl bg-white sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col text-white transition-colors" style={{ background: agency.color }}>
          <div className="p-5 pb-4">
            <p className="text-sm font-semibold">{agency.name}</p>
            <p className="mt-3 font-display text-2xl leading-tight font-bold">Leadership Summit</p>
          </div>
          <div className="mx-5 rounded-xl bg-white p-4">
            <svg
              viewBox={`0 0 ${guest.qr.size} ${guest.qr.size}`}
              className="mx-auto w-full max-w-44"
              shapeRendering="crispEdges"
              role="img"
              aria-label={`Sample QR ticket for ${guest.name}`}
            >
              <path d={guest.qr.d} fill="#14243a" />
            </svg>
          </div>
          <div className="flex items-end justify-between gap-3 p-5">
            <div>
              <p className="font-semibold">{guest.name}</p>
              <p className="text-sm">{guest.type}</p>
            </div>
            <p className="text-sm tabular-nums">{guest.id}</p>
          </div>
        </div>

        <div className="flex flex-col p-5">
          <p aria-live="polite" className="flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold tabular-nums">{arrived.length}</span>{" "}
            <span className="text-slate">of {guests.length} guests arrived</span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full transition-[width]"
              style={{ width: `${(arrived.length / guests.length) * 100}%`, background: agency.color }}
            />
          </div>
          <ul className="my-4 grow">
            {guests.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  aria-pressed={g.id === selected}
                  onClick={() => setSelected(g.id)}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-left aria-pressed:bg-[#e6ecec]"
                >
                  <span className="truncate font-medium">{g.name}</span>
                  <span className="shrink-0 text-sm text-slate">{arrived.includes(g.id) ? "Arrived" : "Expected"}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={toggle} className="button w-full text-white" style={{ background: agency.color }}>
            {isIn ? "Undo check-in" : `Check in ${guest.name.split(" ")[0]}`}
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-white/85">Try it: switch the branding or check in a guest. All names are samples.</p>
    </section>
  );
}
