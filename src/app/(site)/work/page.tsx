import type { Metadata } from "next";
import { ConceptPreview, ConceptText } from "@/components/concepts";
import summit from "@/assets/photos/summit.jpg";
import { FinalCta, PageIntro } from "@/components/sections";
import { concepts } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our work",
  description: "Concept projects from The Event Link: a complete wedding experience, a conference platform, door check-in for 2,000 guests, an event operations dashboard and an online exhibition in 3D.",
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <>
      <PageIntro
        title="See what your event could look like."
        photo={{ src: summit, alt: "A conference audience facing a speaker on stage" }}
      >
        We don&apos;t just design for what should happen. We design for what could happen. As a new studio, we&apos;re showing that with our own concepts, not client projects. Client work will appear here once it&apos;s
        delivered and the client has agreed.
      </PageIntro>
      <div className="wrap band space-y-20 md:space-y-28">
        {concepts.map((c, i) => (
          <article key={c.slug} id={c.slug} className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.800fr)_minmax(0,1fr)] lg:gap-12 lg:even:grid-cols-[minmax(0,1fr)_minmax(0,1.800fr)]">
            <div className={i % 2 ? "lg:order-last" : ""}>
              <ConceptPreview slug={c.slug} />
            </div>
            <div><ConceptText concept={c} level="h2" /></div>
          </article>
        ))}
      </div>
      <FinalCta />
    </>
  );
}
