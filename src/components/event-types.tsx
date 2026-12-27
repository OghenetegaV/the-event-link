import type { StaticImageData } from "next/image";
import corporateEvent from "@/assets/photos/corporate-event.jpg";
import festival from "@/assets/photos/festival.jpg";
import graduates from "@/assets/photos/graduates.jpg";
import summit from "@/assets/photos/summit.jpg";
import phoneFilming from "@/assets/photos/phone-filming.jpg";
import weddingTable from "@/assets/photos/wedding-table.jpg";
import { eventTypes } from "@/lib/content";
import { Qr } from "./mockups/mockups";
import { Photo } from "./photo";

const photos: Record<string, { src: StaticImageData; position?: string }> = {
  weddings: { src: weddingTable },
  conferences: { src: summit, position: "50% 20%" },
  corporate: { src: corporateEvent, position: "60% 50%" },
  exhibitions: { src: phoneFilming, position: "50% 40%" },
  festivals: { src: festival },
  education: { src: graduates, position: "50% 100%" },
};

const Row = ({ a, b }: { a: string; b: string }) => (
  <div className="flex justify-between gap-3 border-b border-line py-1.5 last:border-0"><span>{a}</span><span className="text-slate">{b}</span></div>
);

/** A small interface sample for each kind of event. */
const previews: Record<string, React.ReactNode> = {
  weddings: (
    <div className="w-56 rounded-xl bg-[#fbe9e3] p-5 text-center text-[#5a1f33]">
      <p className="font-display text-xl font-bold">Amara &amp; Daniel</p>
      <p className="mt-1">Two seats are saved for you</p>
      <p className="mt-3 rounded-full bg-[#5a1f33] py-1.5 font-semibold text-white">We&apos;ll be there</p>
    </div>
  ),
  conferences: (
    <div className="w-64 rounded-xl bg-white p-4">
      <p className="mb-1 font-display font-bold">My sessions</p>
      <Row a="Opening keynote" b="10:00" /><Row a="Teams that last" b="11:30" /><Row a="Working session" b="14:00" />
    </div>
  ),
  corporate: (
    <div className="w-60 rounded-xl bg-white p-5">
      <p className="text-slate">Annual company event</p>
      <p className="font-display text-3xl font-bold">84 of 120</p>
      <p>guests have arrived</p>
      <div className="mt-3 h-2 rounded-full bg-line"><div className="h-full w-[70%] rounded-full bg-teal" /></div>
    </div>
  ),
  exhibitions: (
    <div className="w-60 rounded-xl bg-white p-4">
      <p className="mb-2 font-display font-bold">Find a stand</p>
      <div className="grid grid-cols-4 gap-1.5 text-center">
        {["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4"].map((s) => (
          <span key={s} className={`rounded py-2 ${s === "B2" ? "bg-teal font-bold" : "bg-paper"}`}>{s}</span>
        ))}
      </div>
    </div>
  ),
  festivals: (
    <div className="flex w-64 overflow-hidden rounded-xl bg-coral">
      <div className="flex-1 p-4"><p className="font-display text-xl leading-tight font-bold">Lagoon Sounds</p><p className="mt-2">Day pass</p><p>Gate 2</p></div>
      <div className="grid place-items-center border-l-2 border-dashed border-navy/50 bg-white p-3"><Qr text="SAMPLE LS-2" className="size-20" /></div>
    </div>
  ),
  education: (
    <div className="w-64 rounded-md border-4 border-teal bg-white p-4 text-center">
      <p className="text-slate">Certificate of attendance</p>
      <p className="mt-1 font-display text-xl font-bold">Sofia Marsh</p>
      <p className="mt-1">Research Methods Workshop</p>
    </div>
  ),
};

export function EventTypes({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {eventTypes.map((e) => (
        <article key={e.slug} id={e.slug} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
          <div aria-hidden="true" className="relative flex h-80 items-end p-4 text-sm text-navy">
            <Photo {...photos[e.slug]} sizes="(min-width: 1280px) 400px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 92vw" className="absolute! inset-0" />
            <div className="relative rounded-xl shadow-xl shadow-navy/40">{previews[e.slug]}</div>
          </div>
          <div className="p-6">
            <h3 className="text-xl">{e.title}</h3>
            <p className="mt-2 text-slate">{e.text}</p>
            {detailed && (
              <ul className="mt-5 space-y-2 border-t border-line pt-5 font-medium">
                {e.needs.map((n) => <li key={n}>{n}</li>)}
              </ul>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
