import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { DemoLink } from "./demo-link";
import { concepts } from "@/lib/content";
import { ProjectRecording } from "./recording";

type Slug = (typeof concepts)[number]["slug"];

export const everAfterRecording = <ProjectRecording screen={{ name: "ever-after-site", alt: "Recording: scrolling through Amara and Daniel's wedding website" }} phone={{ name: "ever-after-envelope", alt: "Recording: a wedding envelope opens on a phone and the invitation slides out" }} />;

export const nexusRecording = <ProjectRecording screen={{ name: "nexus-site", alt: "Recording: the Nexus Summit home page, where a 3D building fills with people, then a scroll through the site" }} phone={{ name: "nexus-change", alt: "Recording: a phone shows that a session has moved to another hall, then the attendee's entry pass" }} />;

export const controlRoomRecording = <ProjectRecording screen={{ name: "control-room-desk", alt: "Recording: an event director's overview clears an alert, then a 3D model of the festival site opens zone by zone, then a what-if shows what a late delivery would hold up" }} phone={{ name: "control-room-phone", alt: "Recording: on a phone, an alert about missing slides is cleared, then a late delivery is followed through four tasks and its first steps are added to the board" }} />;
export const entrypointRecording = <ProjectRecording screen={{ name: "entrypoint-live", alt: "Recording: the organizer's live arrivals screen for an awards evening, with guests counted in door by door" }} phone={{ name: "entrypoint-door", alt: "Recording: a door team's phone admits one guest, stops a pass that was already used, rejects a copied pass, then admits a VIP" }} />;
export const beyondRecording = <ProjectRecording screen={{ name: "beyond-desk", alt: "Recording: a plan of six coloured exhibition rooms turns slowly, then the camera flies into a red showroom, a lamp changes colour and lights up, and the view moves on to a glowing paper moon" }} phone={{ name: "beyond-phone", alt: "Recording: on a phone, a 3D table lamp is turned, lit and shown in four colours, then the view glides to a folded chair" }} />;

/** Each preview sits on a flat colour. Phones are shown whole; screens fill the panel. */
export const previews: Record<Slug, { panel: string; view: React.ReactNode }> = {
  conference: { panel: "bg-[#bfeedd]", view: nexusRecording },
  wedding: {
    panel: "bg-[#f1ddd6]",
    view: everAfterRecording,
  },
  "check-in": { panel: "bg-[#e3f79a]", view: entrypointRecording },
  dashboard: { panel: "bg-[#e7e2d6]", view: controlRoomRecording },
  mobile: { panel: "bg-[#ffd9cf]", view: beyondRecording },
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
