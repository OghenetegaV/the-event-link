import Image, { type StaticImageData } from "next/image";
import { DemoLink } from "./demo-link";

/** The parts every concept case study shares. */

export const Shot = ({ src, alt, sizes, className = "" }: { src: StaticImageData; alt: string; sizes: string; className?: string }) => <Image src={src} alt={alt} sizes={sizes} placeholder="blur" className={`h-auto w-full ${className}`} />;

export const Phone = ({ src, alt, note }: { src: StaticImageData; alt: string; note: string }) => (
  <figure><div className="overflow-hidden rounded-[1.75rem] border-[6px] border-navy bg-navy"><Shot src={src} alt={alt} sizes="(min-width: 1024px) 280px, 45vw" /></div><figcaption className="mt-4">{note}</figcaption></figure>
);

export const Facts = ({ items }: { items: string[][] }) => (
  <dl className="divide-y divide-line self-start border-y border-line">{items.map(([k, v]) => <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 py-3.5"><dt className="text-slate">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
);

export const Goals = ({ items }: { items: string[] }) => <ul className="mt-6 space-y-3">{items.map((t) => <li key={t} className="border-l-4 border-teal pl-4">{t}</li>)}</ul>;

export const Technology = ({ items }: { items: string[][] }) => (
  <dl className="divide-y divide-line border-y border-line">{items.map(([k, v]) => <div key={k} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[12rem_1fr]"><dt className="font-semibold">{k}</dt><dd className="text-slate">{v}</dd></div>)}</dl>
);

/** What could happen, what we do about it, and where to try it. */
export const WhatIf = ({ items }: { items: string[][] }) => (
  <section className="band bg-paper">
    <div className="wrap">
      <h2 className="title max-w-3xl">Beyond the obvious</h2>
      <p className="mt-4 max-w-2xl text-lg text-slate">We don&apos;t just design for what should happen. We design for what could happen. You can try each of these in the demo.</p>
      <ul className="mt-10 border-b border-line">
        {items.map(([q, a, href]) => (
          <li key={q} className="grid gap-x-10 gap-y-2 border-t border-line py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto]">
            <h3 className="text-xl">{q}</h3>
            <p className="text-slate">{a}</p>
            <DemoLink href={href} about={q} className="inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-teal-ink underline underline-offset-4">Try it</DemoLink>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export const TrySteps = ({ items }: { items: string[][] }) => (
  <ol className="mt-6 space-y-5">
    {items.map(([t, h, d], n) => (
      <li key={t} className="flex gap-5"><span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-navy font-display font-bold text-white">{n + 1}</span><span><DemoLink href={h} className="inline-flex min-h-11 items-center gap-1.5 text-lg font-semibold underline underline-offset-4">{t}</DemoLink><span className="block text-slate">{d}</span></span></li>
    ))}
  </ol>
);
