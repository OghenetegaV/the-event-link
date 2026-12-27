import type { Metadata } from "next";
import Image from "next/image";
import candles from "@/ever-after/art/candles.jpg";
import marquee from "@/ever-after/art/marquee.jpg";
import setting from "@/ever-after/art/setting.jpg";
import { AreaMap } from "@/ever-after/map";
import { Programme } from "@/ever-after/programme";

export const metadata: Metadata = { title: "The celebration", alternates: { canonical: "/ever-after/celebration" } };

export default function Celebration() {
  return (
    <>
      <div className="page grid gap-8 pt-12 sm:pt-20 md:grid-cols-[1.3fr_1fr] md:items-end">
        <h1 className="h1">A garden, a mountain and most of the people we love</h1>
        <p className="max-w-md text-lg">Saturday 6 November 2027, in Constantia, twenty minutes from the middle of Cape Town.</p>
      </div>
      <div className="page mt-12 sm:mt-16"><Image src={marquee} alt="Long tables set for a celebration under a clear marquee between trees" sizes="(min-width: 1184px) 72rem, 100vw" preload className="aspect-[4/3] w-full object-cover sm:aspect-[21/10]" /></div>

      <section className="page gap-y"><h2 className="h2 mb-10">When and where</h2><Programme /></section>

      <section className="bg-shell">
        <div className="page gap-y grid gap-10 md:grid-cols-[1fr_1.3fr] md:gap-16">
          <Image src={candles} alt="Tall rose-coloured candles beside white spring flowers" sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[4/5] w-full object-cover" />
          <div className="self-center">
            <h2 className="h2">What to wear</h2>
            <p className="mt-5">Garden formal. Think of a very good summer party: colour, movement, linen, silk, agbada, kilts. Traditional dress from anywhere is warmly welcome.</p>
            <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {[
                ["For your feet", "The ceremony is on grass. Block heels and flat shoes will be happier than stilettos."],
                ["For the evening", "November days are warm, but the wind drops the temperature quickly after sunset. Bring a layer."],
                ["For the sun", "It's strong at half past three. There will be parasols and sunscreen by the garden gate."],
                ["One small request", "Please leave ivory to Amara and Reid tartan to Daniel's father."],
              ].map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="mt-1">{d}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <section className="page gap-y"><h2 className="h2 mb-10">Find your way around</h2><AreaMap /></section>

      <section className="page grid gap-10 pb-[clamp(4rem,9vw,8rem)] md:grid-cols-[1.3fr_1fr] md:gap-16">
        <div>
          <h2 className="h2">If the wind has other plans</h2>
          <p className="mt-5 max-w-xl">In Cape Town the south-easter doesn&apos;t send a reply card. If it&apos;s too strong for the garden, the ceremony moves into the marquee a few steps away, at the same time.</p>
          <p className="mt-4 max-w-xl">Any change will be sent to you and shown at the top of your invitation, with the old details beside the new ones, so you never have to guess which is right.</p>
          <h2 className="h2 mt-14">Getting around on the day</h2>
          <p className="mt-5 max-w-xl">The garden has a step-free gravel path, reserved seats at the end of rows and an accessible toilet. Tell us what would help when you reply. Only Naledi, our planner, sees what you write there.</p>
        </div>
        <Image src={setting} alt="Two place settings with rose-coloured flowers between them" sizes="(min-width: 768px) 40vw, 100vw" className="aspect-square w-full object-cover" />
      </section>
    </>
  );
}
