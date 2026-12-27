import type { Metadata } from "next";
import { EventTypes } from "@/components/event-types";
import confetti from "@/assets/photos/confetti.jpg";
import { Benefits, FinalCta, PageIntro } from "@/components/sections";

export const metadata: Metadata = {
  title: "Solutions by event type",
  description: "Digital solutions for weddings, conferences, corporate events, exhibitions, festivals, and educational and nonprofit events.",
  alternates: { canonical: "/solutions" },
};

export default function Solutions() {
  return (
    <>
      <PageIntro
        title="Every event is different. Its digital experience should be too."
        photo={{ src: confetti, alt: "A couple under falling confetti, with guests on either side" }}
      >
        Find the kind of event you&apos;re planning and see where the right technology can help.
      </PageIntro>
      <section className="pb-20 md:pb-28"><div className="wrap"><h2 className="sr-only">Event types</h2><EventTypes detailed /></div></section>
      <Benefits />
      <FinalCta />
    </>
  );
}
