import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import bay from "@/ever-after/art/card-bay.jpg";
import harbour from "@/ever-after/art/card-harbour.jpg";
import mountain from "@/ever-after/art/card-mountain.jpg";
import seapoint from "@/ever-after/art/card-seapoint.jpg";
import cableway from "@/ever-after/art/cableway.jpg";
import lion from "@/ever-after/art/lions-head.jpg";
import { Postcards } from "@/ever-after/gallery";

export const metadata: Metadata = { title: "Our story", alternates: { canonical: "/ever-after/story" } };

const cards = [
  { art: mountain, place: "Table Mountain", from: "Daniel", to: "to Amara, Lagos", note: "Found this in a shop on Leith Walk. It's the mountain, as seen by someone who got a better day for it than we did. How is the cello?" },
  { art: harbour, place: "the docks", from: "Amara", to: "to Daniel, Edinburgh", note: "Your card took nineteen days. I have decided that's how long it takes to think of a good answer. The cello is well. I am learning the Elgar." },
  { art: bay, place: "Camps Bay", from: "Daniel", to: "to Amara, Lagos", note: "I bound a book this week with a cover the colour of this sea. I'd like to show you both, in the wrong order if necessary." },
  { art: seapoint, place: "Sea Point", from: "Amara", to: "to Daniel, Edinburgh", note: "Enough stamps. I land in Edinburgh on the 14th. Bring a coat for me, you've told me about the weather sixty times." },
];

export default function Story() {
  return (
    <>
      <div className="page pt-12 sm:pt-20">
        <h1 className="h1 max-w-4xl">Sixty-one postcards and one closed cable car</h1>
      </div>

      <section className="page grid gap-8 py-14 sm:py-20 md:grid-cols-[1.5fr_1fr] md:gap-14">
        <Image src={cableway} alt="Cloud pouring over Table Mountain beside the cable station" sizes="(min-width: 768px) 60vw, 100vw" preload className="w-full" />
        <div className="self-end">
          <p className="font-semibold text-bloom">March 2019</p>
          <h2 className="h2 mt-2">Closed for wind</h2>
          <p className="mt-5">Amara had flown in from Lagos to play one concert. Daniel had come from Edinburgh to look at one very old book. Each had a single free day, and each had spent it in the same queue.</p>
          <p className="mt-4">They waited two hours for a mountain they never went up. By the time the ticket office gave up, neither of them minded. They swapped addresses, because Daniel had dropped his phone in the harbour that morning.</p>
        </div>
      </section>

      <section className="bg-aloe text-white">
        <div className="page gap-y grid gap-8 md:grid-cols-[1fr_1.5fr] md:gap-14">
          <div><p className="font-semibold text-[#f0b9c5]">2019 to 2022</p><h2 className="h2 mt-2">The long way round</h2></div>
          <div className="max-w-xl space-y-4">
            <p>He sent the first postcard from Edinburgh. She answered it from Lagos. Neither of them suggested doing it any faster.</p>
            <p>There were sixty-one in the end. One was fourteen months late and arrived after its own reply. All of them are in a shoebox that will be coming to the garden with us.</p>
          </div>
        </div>
      </section>

      <section className="page gap-y" aria-labelledby="cards">
        <h2 id="cards" className="h2">Four from the shoebox</h2>
        <p className="mt-3 mb-10">Turn them over to read the other side.</p>
        <Postcards cards={cards} />
      </section>

      <section className="bg-shell">
        <div className="page gap-y grid items-center gap-8 md:grid-cols-[1fr_1.4fr] md:gap-14">
          <div>
            <p className="font-semibold text-bloom">April 2026</p>
            <h2 className="h2 mt-2">Lion&apos;s Head, ten to seven</h2>
            <p className="mt-5">By then they&apos;d shared a flat in Edinburgh for three years, and still left each other postcards on the kitchen table.</p>
            <p className="mt-4">They went back to Cape Town for the mountain they&apos;d missed. It was closed again. So they climbed the smaller one next door in the dark, and as the sun came up Daniel handed her number sixty-two. It had one line on it, and she wrote her answer underneath.</p>
          </div>
          <Image src={lion} alt="Lion's Head, a pointed peak, against a clear early sky" sizes="(min-width: 768px) 55vw, 100vw" className="w-full" />
        </div>
      </section>

      <section className="page gap-y">
        <p className="font-semibold text-bloom">6 November 2027</p>
        <h2 className="h1 mt-2">This part has you in it</h2>
        <Link href="/ever-after/celebration" className="btn mt-8">See the celebration</Link>
      </section>
    </>
  );
}
