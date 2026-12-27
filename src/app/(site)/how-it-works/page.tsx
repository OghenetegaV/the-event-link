import type { Metadata } from "next";
import notes from "@/assets/photos/notes.jpg";
import { Faq, FinalCta, PageIntro } from "@/components/sections";
import { steps } from "@/lib/content";

export const metadata: Metadata = {
  title: "How it works",
  description: "How The Event Link takes your event from first conversation to launch: discover, design, develop, launch and support.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorks() {
  return (
    <>
      <PageIntro
        title="From your idea to a fully connected event experience."
        photo={{ src: notes, alt: "Hands writing in a notebook on a table shared with laptops" }}
      >
        Event dates don&apos;t move, so we agree the scope early and leave proper time for testing.
      </PageIntro>
      <section className="band">
        <ol className="wrap">
          {steps.map((s, i) => (
            <li key={s.title} className="relative grid gap-x-10 gap-y-5 pb-14 pl-18 last:pb-0 lg:grid-cols-[minmax(0,1.300fr)_minmax(0,1fr)_minmax(0,1fr)]">
              {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-6 left-6 h-full w-0.5 bg-teal" />}
              <span aria-hidden="true" className="absolute top-0 left-0 grid size-12 place-items-center rounded-full bg-navy font-display font-bold text-white">0{i + 1}</span>
              <div><h2 className="text-2xl">{s.title}</h2><p className="mt-2 text-lg text-slate">{s.text}</p></div>
              <div className="lg:pt-1"><h3 className="text-base">What you do</h3><p className="mt-1 text-slate">{s.you}</p></div>
              <div className="lg:pt-1"><h3 className="text-base">What you get</h3><p className="mt-1 text-slate">{s.get}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section className="band bg-paper">
        <div className="wrap grid gap-8 md:grid-cols-3 md:gap-12">
          <h2 className="title md:col-span-3">Agreed before we build</h2>
          <div><h3 className="text-xl">Payment</h3><p className="mt-2 text-slate">Fixed projects are normally split into 50% to start, 30% at an agreed milestone and 20% before launch. Extra requests are priced separately and need your approval.</p></div>
          <div><h3 className="text-xl">Guest data</h3><p className="mt-2 text-slate">You own your guest data. The agreement says who can see it, how long we hold it and when we delete it.</p></div>
          <div><h3 className="text-xl">Event-day backup</h3><p className="mt-2 text-slate">If check-in is part of your project, we agree a fallback for poor signal, including a guest list your team can use offline.</p></div>
        </div>
      </section>
      <Faq />
      <FinalCta />
    </>
  );
}
