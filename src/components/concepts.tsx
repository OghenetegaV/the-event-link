import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { DemoLink } from "./demo-link";
import everAfter from "@/assets/ever-after/home.jpg";
import everAfterPhone from "@/assets/ever-after/phone-card.jpg";
import { concepts } from "@/lib/content";
import { CheckInMock, DashboardMock, PhoneMock, PollMock, RegistrationMock } from "./mockups/mockups";

type Slug = (typeof concepts)[number]["slug"];

/** Each preview sits on a flat colour. Phones are shown whole; screens fill the panel. */
export const previews: Record<Slug, { panel: string; view: React.ReactNode }> = {
  conference: { panel: "bg-teal", view: <div className="w-full"><RegistrationMock /></div> },
  wedding: {
    panel: "bg-[#f1ddd6]",
    view: (
      <div className="relative w-full pr-[12%] pb-[6%]">
        <Image src={everAfter} alt="The Ever After home page, with the names Amara and Daniel above a painting of lilies by the sea" sizes="(min-width: 1024px) 700px, 90vw" className="w-full rounded-lg shadow-xl" />
        <Image src={everAfterPhone} alt="A personal invitation open on a phone" sizes="200px" className="absolute right-0 bottom-0 w-[24%] rounded-[8%/4%] border-4 border-navy shadow-xl" />
      </div>
    ),
  },
  "check-in": { panel: "bg-mint", view: <div className="w-1/2 max-w-52"><CheckInMock /></div> },
  dashboard: { panel: "bg-[#dfe6e8]", view: <div className="w-full"><DashboardMock /></div> },
  mobile: { panel: "bg-teal", view: <><div className="w-2/5 max-w-44"><PhoneMock /></div><div className="mt-10 w-2/5 max-w-44"><PollMock /></div></> },
};

export function ConceptPreview({ slug, className = "" }: { slug: Slug; className?: string }) {
  const { panel, view } = previews[slug];
  return <div className={`flex items-center justify-center gap-5 overflow-hidden rounded-2xl p-6 sm:p-9 ${panel} ${className}`}>{view}</div>;
}

export function ConceptText({ concept, level = "h3" }: { concept: (typeof concepts)[number]; level?: "h2" | "h3" }) {
  const Heading = level;
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
        <span className="rounded bg-navy px-2.5 py-1 text-white">Concept</span>
        <span className="text-teal-ink">{concept.category}</span>
      </p>
      <Heading className="mt-3 text-2xl">{concept.title}</Heading>
      <p className="mt-2 text-slate">{concept.text}</p>
      <p className="mt-4 font-medium">
        <span className="sr-only">Key features: </span>
        {concept.features.join(" / ")}
      </p>
      {concept.study && concept.demo && (
        <p className="mt-6 flex flex-wrap gap-3">
          <Link href={concept.study} className="button bg-teal text-navy hover:bg-mint">Read the case study <ArrowRight className="size-4" aria-hidden="true" /></Link>
          <DemoLink href={concept.demo} className="button border border-navy hover:bg-navy hover:text-white">Open the live demo</DemoLink>
        </p>
      )}
    </>
  );
}
