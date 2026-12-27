import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import concert from "@/assets/photos/concert.jpg";
import corporateEvent from "@/assets/photos/corporate-event.jpg";
import venue from "@/assets/photos/venue.jpg";
import { ConceptPreview, ConceptText } from "@/components/concepts";
import { Connections } from "@/components/connections";
import { EventTypes } from "@/components/event-types";
import { HeroVisual } from "@/components/hero-visual";
import { ModulePicker } from "@/components/module-picker";
import { Photo } from "@/components/photo";
import { Benefits, Buttons, Faq, FinalCta, Process } from "@/components/sections";
import { TypingLine } from "@/components/typing-line";
import { concepts } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  slogan: site.tagline,
  description: site.description,
};

export default function Home() {
  const [first, ...rest] = concepts;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <section className="overflow-x-clip bg-paper">
        <div className="wrap grid items-center gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.150fr)] lg:gap-10 lg:py-16">
          <div>
            <p className="text-sm font-semibold tracking-wide text-teal-ink">EVENT TECHNOLOGY, BUILT AROUND YOU</p>
            <h1 className="mt-4 text-[2.200rem] leading-[1.080] sm:text-5xl xl:text-[3.400rem]">
              Whatever You&apos;re Planning, We Have a Digital Solution.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate">
              From personalized event websites and digital invitations to registration platforms, guest management systems and
              custom applications, we design and develop digital solutions tailored to your event.
            </p>
            <div className="max-w-md"><TypingLine /></div>
            <div className="mt-6"><Buttons secondary="Explore Our Solutions" href="/solutions" /></div>
          </div>
          <HeroVisual />
        </div>
      </section>

      <section className="band">
        <div className="wrap grid gap-8 lg:grid-cols-2 lg:gap-20">
          <h2 className="title">More Than Event Websites. Complete Digital Experiences.</h2>
          <div className="space-y-5 text-lg text-slate">
            <p className="text-xl font-medium text-navy">
              An event is made up of many moving parts, and the digital experience should bring them together.
            </p>
            <p>
              At The Event Link, we combine creativity and technology to build digital solutions that simplify event processes,
              improve guest experiences and help organizers stay in control.
            </p>
            <p>
              Whether you need a simple digital invitation or a complete event management platform, we create solutions that work
              around your event.
            </p>
          </div>
        </div>
        <div className="wrap mt-12 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-[1.5fr_1fr_1fr] lg:mt-16">
          <Photo src={venue} alt="A long hall set for a celebration, with string lights over the tables" sizes="(min-width: 1280px) 510px, (min-width: 768px) 41vw, 92vw" className="col-span-2 h-56 rounded-2xl sm:h-72 md:col-span-1 lg:h-88" />
          <Photo src={corporateEvent} alt="People at round tables raising their hands during a business event" sizes="(min-width: 768px) 420px, 60vw" position="45% 50%" className="h-48 rounded-2xl sm:h-72 lg:h-88" />
          <Photo src={concert} alt="An audience facing a lit stage with hands in the air" sizes="(min-width: 768px) 520px, 70vw" position="20% 50%" className="h-48 rounded-2xl sm:h-72 lg:h-88" />
        </div>
      </section>

      <section className="band bg-navy text-white">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="title">Everything Your Event Needs, Connected.</h2>
            <p className="mt-5 text-lg text-white/80">
              From the first invitation to the final guest check-in, we build the digital tools that make your event work better.
            </p>
          </div>
          <Connections />
        </div>
      </section>

      <section className="band">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="title">Your Event Sets the Requirements. We Build the Technology.</h2>
            <div className="mt-6 space-y-5 text-lg text-slate">
              <p>
                No two events operate in exactly the same way. That&apos;s why we don&apos;t believe in forcing every organizer into
                the same digital experience.
              </p>
              <p>We take the time to understand your event, identify what you need and develop a solution that fits.</p>
              <p>Whether you need one specific feature or an entire digital ecosystem, we build around your requirements.</p>
            </div>
          </div>
          <ModulePicker />
        </div>
      </section>

      <section className="band bg-paper">
        <div className="wrap">
          <h2 className="title max-w-2xl">Whatever You&apos;re Organizing, We Have a Solution.</h2>
          <EventTypes />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="title">See What Your Event Could Look Like.</h2>
              <p className="mt-4 text-lg text-slate">These are our own concept projects, made to show what&apos;s possible.</p>
            </div>
            <Link href="/work" className="flex min-h-11 items-center gap-2 font-semibold text-teal-ink underline underline-offset-4">
              View our work <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <article className="mt-12 grid items-center gap-8 lg:grid-cols-[minmax(0,1.800fr)_minmax(0,1fr)]">
            <ConceptPreview slug={first.slug} />
            <div><ConceptText concept={first} /></div>
          </article>
          <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2">
            {rest.map((c) => (
              <article key={c.slug}>
                <ConceptPreview slug={c.slug} className="mb-6 h-72 sm:h-88 md:h-72 lg:h-96" />
                <ConceptText concept={c} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band bg-paper">
        <div className="wrap">
          <h2 className="title max-w-3xl">From Your Idea to a Fully Connected Event Experience.</h2>
          <Process />
        </div>
      </section>

      <Benefits />
      <Faq />
      <FinalCta />
    </>
  );
}
