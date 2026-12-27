import type { Metadata } from "next";
import Image from "next/image";
import chapmans from "@/ever-after/art/chapmans.jpg";
import hout from "@/ever-after/art/hout-bay.jpg";
import { AreaMap } from "@/ever-after/map";
import { planner, stays } from "@/ever-after/model";

export const metadata: Metadata = { title: "Travel and staying", alternates: { canonical: "/ever-after/travel" } };

const faqs = [
  ["Do I need a visa?", "It depends on your passport. Many visitors can stay for up to 90 days without one, but Nigerian passport holders normally need to apply. Check with the South African mission in your country before you book, and start early."],
  ["What do children need?", "Rules for travelling with under-18s are stricter than in many countries, and you may be asked for birth certificates or a consent letter. Check the current requirements with your airline and the Department of Home Affairs."],
  ["What will the weather be like?", "Late spring. Expect warm days, cool evenings and a good chance of wind."],
  ["What about plugs and money?", "Sockets are mostly the large three-pin type M, with some newer type N. Cards are accepted almost everywhere, and the currency is the rand."],
  ["Can I use a taxi app?", "Yes, they're widely used in the city. On the wedding day the shuttle is easier, because the venue is down a long private lane."],
  ["What if my flight is late?", "Call or text Naledi. She has the shuttle driver's number and a list of who's on which flight."],
];

export default function Travel() {
  return (
    <>
      <div className="page grid gap-8 pt-12 sm:pt-20 md:grid-cols-[1.3fr_1fr] md:items-end">
        <h1 className="h1">Getting here is half the story</h1>
        <p className="max-w-md text-lg">Where to land, where to sleep, and who to call if something goes wrong.</p>
      </div>
      <div className="page mt-12 sm:mt-16"><Image src={hout} alt="Hout Bay seen from Chapman's Peak, with blue-green water and mountains" sizes="(min-width: 1184px) 72rem, 100vw" preload className="aspect-[4/3] w-full object-cover sm:aspect-[21/9]" /></div>

      <section className="page gap-y">
        <h2 className="h2">Where to stay</h2>
        <p className="mt-4 max-w-xl">Naledi is holding rooms at all three until 1 August. Tell us your choice when you reply and she&apos;ll send the booking details.</p>
        <ul className="mt-10">
          {stays.map((s) => (
            <li key={s.id} className="grid gap-x-10 gap-y-2 border-t border-rule py-7 md:grid-cols-[1.1fr_1.6fr_1fr]">
              <h3 className="h3">{s.name}<span className="block font-sans text-base text-moss">{s.area}</span></h3>
              <p>{s.about}</p>
              <p className="md:text-right"><strong className="font-semibold">{s.drive}</strong><br />{s.rate}</p>
            </li>
          ))}
        </ul>
        <p className="border-t border-rule pt-4 text-sm text-moss">These places and prices are fictional.</p>
      </section>

      <section className="bg-aloe text-white">
        <div className="page gap-y grid gap-12 md:grid-cols-3">
          <div><h2 className="h3">Landing</h2><p className="mt-3">Fly to Cape Town International (CPT). There are direct flights from several European cities. From Lagos you&apos;ll usually connect once. Cape Town is two hours ahead of London in November, and one hour ahead of Lagos.</p></div>
          <div><h2 className="h3">From the airport</h2><p className="mt-3">Order a car from the marked pick-up area inside the airport, or hire one if you&apos;d like to explore. They drive on the left. Please don&apos;t accept lifts from anyone who approaches you.</p></div>
          <div><h2 className="h3">On the wedding day</h2><p className="mt-3">Shuttles collect guests from The Promenade Rooms at 14:00 and Kloof Street Lodge at 14:15. They return throughout the evening. Ask for a seat when you reply.</p></div>
        </div>
      </section>

      <section className="page gap-y"><h2 className="h2 mb-10">Where everything is</h2><AreaMap /></section>

      <section className="bg-shell">
        <div className="page gap-y grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="h2">Things people have already asked</h2>
          <div>
            {faqs.map(([q, a]) => (
              <details key={q} className="group border-t border-aloe/25 last:border-b">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">{q}<span aria-hidden="true" className="display text-3xl leading-none text-bloom transition-transform group-open:rotate-45">+</span></summary>
                <p className="pb-6">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="page gap-y grid gap-10 md:grid-cols-[1.2fr_1fr] md:gap-16" aria-labelledby="help">
        <div>
          <h2 id="help" className="h2">If you need help quickly</h2>
          <p className="mt-4">Save these before you fly.</p>
          <dl className="mt-8 divide-y divide-rule border-y border-rule">
            {[
              ["Any emergency, from a mobile", "112", "112"],
              ["Ambulance and fire", "10177", "10177"],
              ["Police", "10111", "10111"],
              [`${planner.name}, wedding planner`, planner.phone, planner.phone.replaceAll(" ", "")],
            ].map(([who, shown, tel]) => (
              <div key={who} className="flex flex-wrap items-center justify-between gap-x-6 py-3"><dt>{who}</dt><dd><a href={`tel:${tel}`} className="display inline-flex min-h-11 items-center text-2xl underline decoration-1 underline-offset-4">{shown}</a></dd></div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-moss">The three emergency numbers are real South African services. Naledi and her number are fictional.</p>
        </div>
        <Image src={chapmans} alt="The coast road curving below Chapman's Peak" sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[4/3] w-full object-cover" />
      </section>
    </>
  );
}
