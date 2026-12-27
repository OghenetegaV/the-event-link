import type { Metadata } from "next";
import conversation from "@/assets/photos/conversation.jpg";
import { Benefits, FinalCta, PageIntro } from "@/components/sections";

export const metadata: Metadata = {
  title: "About",
  description: "The Event Link is an event technology studio building custom digital solutions for events internationally.",
  alternates: { canonical: "/about" },
};

const principles = [
  ["Start with the event", "We ask about your guests, your team and the day itself before we suggest any technology."],
  ["Build only what helps", "If one feature solves the problem, we'll say so. You don't need a platform to send an invitation."],
  ["Be clear about limits", "You'll know what's included, what isn't and what it costs before work begins."],
];

export default function About() {
  return (
    <>
      <PageIntro
        title="The technology partner behind the event."
        photo={{ src: conversation, alt: "Two people talking at a table by a window" }}
      >
        You plan the event. We design and build the digital side of it.
      </PageIntro>
      <section className="band">
        <div className="wrap grid gap-8 lg:grid-cols-2 lg:gap-20">
          <h2 className="title">We don&apos;t ask your event to fit a template.</h2>
          <div className="space-y-5 text-lg text-slate">
            <p>
              Most event platforms start with a fixed set of features and ask organizers to work around them. That&apos;s fine for
              many events. It&apos;s frustrating when yours is the one that doesn&apos;t fit.
            </p>
            <p>
              The Event Link was started to work the other way round. We&apos;re a new studio, taking on projects from
              organizers, planners and agencies internationally.
            </p>
            <p>Because we&apos;re small, you deal directly with the people designing and building your solution.</p>
          </div>
        </div>
      </section>
      <section className="band bg-paper">
        <div className="wrap">
          <h2 className="title">How we make decisions</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {principles.map(([t, d]) => (
              <div key={t} className="border-t-2 border-teal pt-5"><h3 className="text-xl">{t}</h3><p className="mt-2 text-slate">{d}</p></div>
            ))}
          </div>
        </div>
      </section>
      <Benefits />
      <FinalCta />
    </>
  );
}
