"use client";
import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

export type Card = { art: StaticImageData; place: string; to: string; from: string; note: string };

export function Postcards({ cards }: { cards: Card[] }) {
  const [turned, setTurned] = useState<string[]>([]);
  return (
    <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
      {cards.map((c) => {
        const back = turned.includes(c.place);
        return (
          <li key={c.place}>
            <button type="button" aria-pressed={back} aria-label={`Postcard of ${c.place}. ${back ? `It says: ${c.note} ${c.from}` : "Turn over to read it"}`} onClick={() => setTurned(back ? turned.filter((x) => x !== c.place) : [...turned, c.place])} className="turn block w-full cursor-pointer text-left">
              <span>
                <span className="side postcard block p-2 sm:p-3"><Image src={c.art} alt="" sizes="(min-width: 640px) 45vw, 100vw" className="aspect-[8/5] w-full object-cover" /></span>
                <span className="side back postcard flex flex-col justify-between overflow-hidden p-5 sm:p-7">
                  <span className="hand block text-[clamp(1.15rem,4.6vw,1.5rem)]">{c.note}</span>
                  <span className="hand flex justify-between gap-4 text-xl"><span>{c.from}</span><span className="text-right">{c.to}</span></span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
