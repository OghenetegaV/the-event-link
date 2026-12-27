import type { Metadata } from "next";
import { ConceptPreview, ConceptText } from "@/components/concepts";
import { DoorDemo } from "@/components/door-demo";
import summit from "@/assets/photos/summit.jpg";
import { FinalCta, PageIntro } from "@/components/sections";
import { concepts } from "@/lib/content";
import { qrPath } from "@/lib/qr";

export const metadata: Metadata = {
  title: "Our work",
  description: "Concept projects from The Event Link: a complete wedding experience, conference registration, QR check-in, an organizer dashboard and a mobile event experience.",
  alternates: { canonical: "/work" },
};

const guests = [
  ["EL-1041", "Amara Bello", "Speaker"],
  ["EL-1042", "James Whitlock", "Delegate"],
  ["EL-1043", "Priya Nair", "Delegate"],
  ["EL-1044", "Tunde Adeyemi", "Sponsor"],
  ["EL-1045", "Sofia Marsh", "Delegate"],
].map(([id, name, type]) => ({ id, name, type, qr: qrPath(`SAMPLE ${id}`) }));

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
              {c.slug === "check-in" ? (
                <div className="rounded-2xl bg-navy p-4 sm:p-9"><DoorDemo guests={guests} /></div>
              ) : (
                <ConceptPreview slug={c.slug} />
              )}
            </div>
            <div><ConceptText concept={c} level="h2" /></div>
          </article>
        ))}
      </div>
      <FinalCta />
    </>
  );
}
