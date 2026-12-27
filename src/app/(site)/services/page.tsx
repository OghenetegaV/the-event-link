import type { Metadata } from "next";
import { Packages } from "@/components/packages";
import phoneFilming from "@/assets/photos/phone-filming.jpg";
import { FinalCta, PageIntro } from "@/components/sections";
import { services } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description: "Event websites, digital invitations, registration, guest management, QR check-in, event systems and custom applications.",
  alternates: { canonical: "/services" },
};

export default function Services() {
  return (
    <>
      <PageIntro
        title="Choose one service, or connect them all."
        photo={{ src: phoneFilming, alt: "A guest filming a stage on a phone" }}
      >
        Each service works by itself. Together, they share the same guest list, branding and information.
      </PageIntro>
      <section className="band">
        <div className="wrap"><div className="divide-y divide-line border-y border-line">
          {services.map(({ slug, icon: Icon, title, text, features }) => (
            <article key={slug} id={slug} className="grid gap-x-10 gap-y-4 py-9 lg:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.200fr)_minmax(0,1fr)]">
              <span className="grid size-12 place-items-center rounded-xl bg-navy text-mint"><Icon className="size-6" aria-hidden="true" /></span>
              <h2 className="text-2xl leading-tight">{title}</h2>
              <p className="text-lg text-slate">{text}</p>
              <ul className="space-y-2 font-medium">{features.map((f) => <li key={f}>{f}</li>)}</ul>
            </article>
          ))}
        </div></div>
      </section>
      <section id="pricing" className="band bg-paper">
        <div className="wrap">
          <h2 className="title">What it costs</h2>
          <p className="mt-4 max-w-2xl text-lg text-slate">Start from the closest package. Your quote will list exactly what&apos;s included.</p>
          <Packages />
        </div>
      </section>
      <FinalCta />
    </>
  );
}
