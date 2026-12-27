import { ArrowRight, Plus } from "lucide-react";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import crowd from "@/assets/photos/crowd.jpg";
import planning from "@/assets/photos/planning.jpg";
import { benefits, faqs, steps } from "@/lib/content";
import { Photo } from "./photo";

export function Buttons({ secondary, href, dark = false }: { secondary: string; href: string; dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Link href="/contact" className={`button ${dark ? "bg-navy text-white hover:bg-[#0c1828]" : "bg-teal text-navy hover:bg-mint"}`}>
        Tell Us About Your Event <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
      <Link href={href} className="button border border-navy hover:bg-navy hover:text-white">{secondary}</Link>
    </div>
  );
}

export function PageIntro({ title, children, photo }: { title: string; children: React.ReactNode; photo?: { src: StaticImageData; alt: string } }) {
  return (
    <section className="bg-paper">
      <div className={`wrap py-14 ${photo ? "grid items-center gap-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:py-16 lg:gap-16" : "md:py-20"}`}>
        <div>
          <h1 className="max-w-4xl text-4xl leading-[1.08] md:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate">{children}</p>
        </div>
        {photo && <Photo {...photo} eager sizes="(min-width: 1280px) 530px, (min-width: 768px) 45vw, 92vw" className="aspect-[3/2] rounded-2xl" />}
      </div>
    </section>
  );
}

export function Process() {
  return (
    <ol className="mt-12 grid lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} className="relative pb-10 pl-20 last:pb-0 lg:pt-20 lg:pr-8 lg:pb-0 lg:pl-0">
          {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-6 left-6 h-full w-0.5 bg-teal lg:h-0.5 lg:w-full" />}
          <span aria-hidden="true" className="absolute top-0 left-0 grid size-12 place-items-center rounded-full bg-navy font-display font-bold text-white">
            0{i + 1}
          </span>
          <h3 className="text-xl">{s.title}</h3>
          <p className="mt-2 text-slate">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function Benefits() {
  return (
    <section className="band bg-navy text-white">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.300fr)] lg:gap-20">
        <div className="flex flex-col gap-8">
          <h2 className="title">Technology That Works Around You.</h2>
          <Photo src={planning} alt="People planning together around a table with notebooks and a laptop" sizes="(min-width: 1024px) 480px, 92vw" className="aspect-[3/2] rounded-2xl lg:aspect-auto lg:min-h-64 lg:flex-1" />
        </div>
        <ul className="divide-y divide-white/20 border-y border-white/20">
          {benefits.map(({ icon: Icon, title, text }) => (
            <li key={title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 gap-y-1 py-5 sm:grid-cols-[2rem_14rem_minmax(0,1fr)] sm:items-center">
              <Icon className="size-6 text-mint" aria-hidden="true" />
              <h3 className="text-lg">{title}</h3>
              <p className="col-start-2 text-white/80 sm:col-start-3">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="band">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.700fr)] lg:gap-20">
        <h2 className="title">Questions, Answered.</h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <Plus className="size-5 shrink-0 text-teal-ink transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="max-w-2xl pb-6 text-slate">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="bg-teal">
      <div className="wrap grid items-center gap-10 py-16 md:py-20 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="title">Have an Event in Mind? Let&apos;s Build Something for It.</h2>
          <p className="mt-5 mb-7 max-w-xl text-lg">
            Tell us what you&apos;re planning, what you need and what you want your guests to experience. We&apos;ll help you find the
            right digital solution.
          </p>
          <Buttons secondary="Explore Our Services" href="/services" dark />
        </div>
        <Photo src={crowd} alt="A large crowd at an evening event, some with their hands raised" sizes="(min-width: 1280px) 590px, (min-width: 1024px) 45vw, 92vw" className="aspect-[3/2] rounded-2xl" />
      </div>
    </section>
  );
}
