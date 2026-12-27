"use client";

import { useInView } from "motion/react";
import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { services } from "@/lib/content";
import { Mark } from "./logo";

// Desktop geometry in px: four fixed-height cards per side, with the hub centred between them.
const CARD = 140;
const GAP = 16;
const HEIGHT = CARD * 4 + GAP * 3;
const WIDTH = 80;

function Wires({ side }: { side: "left" | "right" }) {
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="none"
      aria-hidden="true"
      className={`row-start-1 hidden lg:block ${side === "left" ? "col-start-2" : "col-start-4 -scale-x-100"}`}
    >
      {[0, 1, 2, 3].map((i) => {
        const card = CARD / 2 + i * (CARD + GAP);
        const hub = HEIGHT / 2 + (i - 1.5) * 56;
        const d = `M${WIDTH} ${hub}H${WIDTH - 18}L20 ${card}H0`;
        const delay = { "--delay": `${i * 0.18 + (side === "right" ? 0.09 : 0)}s` } as CSSProperties;
        return (
          <g key={i} style={delay}>
            <path d={d} pathLength={100} className="wire" stroke="var(--color-teal)" strokeWidth="2" strokeLinejoin="round" />
            <path d={d} pathLength={100} className="pulse" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="5" cy={card} r="5" className="node" fill="var(--color-mint)" />
          </g>
        );
      })}
    </svg>
  );
}

function Cards({ items, side }: { items: typeof services; side: "left" | "right" }) {
  return (
    <ul className={`relative grid gap-4 pl-8 lg:row-start-1 lg:pl-0 ${side === "left" ? "lg:col-start-1" : "lg:col-start-5"}`}>
      <li aria-hidden="true" className="trunk absolute -top-4 bottom-0 left-2 w-0.5 bg-teal lg:hidden" />
      {items.map(({ slug, icon: Icon, title, short }) => (
        <li key={slug} className="relative lg:h-35">
          <span aria-hidden="true" className="absolute top-1/2 -left-8 h-0.5 w-8 translate-x-2 bg-teal lg:hidden" />
          <span aria-hidden="true" className="absolute top-1/2 -left-[1.800rem] size-2.5 -translate-y-1/2 rounded-full bg-mint lg:hidden" />
          <Link
            href={`/services#${slug}`}
            className="relative flex h-full flex-col justify-center rounded-xl border border-white/20 bg-navy p-5 transition-colors hover:border-mint lg:px-4 lg:py-2 xl:px-5"
          >
            <h3 className="flex items-center gap-3 leading-tight">
              <Icon className="size-5 shrink-0 text-mint" aria-hidden="true" />
              {title}
            </h3>
            <p className="mt-2 text-[0.940rem] leading-snug text-white/75">{short}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Connections() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  return (
    <div
      ref={ref}
      className={`mt-14 grid gap-4 lg:grid-cols-[minmax(0,1fr)_80px_15rem_80px_minmax(0,1fr)] lg:gap-0 xl:grid-cols-[minmax(0,1fr)_80px_19rem_80px_minmax(0,1fr)] ${inView ? "on" : ""}`}
    >
      <div className="self-center rounded-2xl bg-white p-6 text-navy lg:col-start-3 lg:row-start-1 lg:flex lg:h-80 lg:flex-col lg:justify-between">
        <Mark className="h-9 w-auto self-start" />
        <div className="mt-5 lg:mt-0">
          <p className="font-display text-2xl leading-tight font-bold">Your event platform</p>
          <p className="mt-2 text-slate">One guest record, shared by every tool you choose.</p>
        </div>
        <div className="mt-5 rounded-lg bg-paper p-4 lg:mt-0">
          <p className="font-semibold">Priya Nair</p>
          <p className="text-sm text-slate">Invited, registered, checked in</p>
        </div>
      </div>
      <Wires side="left" />
      <Wires side="right" />
      <Cards items={services.slice(0, 4)} side="left" />
      <Cards items={services.slice(4)} side="right" />
    </div>
  );
}
