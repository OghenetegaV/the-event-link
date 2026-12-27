import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import envelope from "@/assets/ever-after/envelope.jpg";
import home from "@/assets/ever-after/home.jpg";
import card from "@/assets/ever-after/phone-card.jpg";
import change from "@/assets/ever-after/phone-change.jpg";
import pass from "@/assets/ever-after/phone-pass.jpg";
import reply from "@/assets/ever-after/phone-reply.jpg";
import planner from "@/assets/ever-after/planner.jpg";
import seating from "@/assets/ever-after/seating.jpg";
import { DemoLink } from "@/components/demo-link";
import { FinalCta } from "@/components/sections";

/** Every visit starts with a sealed envelope, addressed to a sample guest. */
const sampleEnvelope = "/ever-after/i/THR2V8NCPK?envelope";

export const metadata: Metadata = {
  title: "The Ever After: a wedding concept",
  description: "How we'd run the whole guest journey for a destination wedding: personal invitations, household replies, seating, changes on the day and arrivals. An independent concept project.",
  alternates: { canonical: "/work/the-ever-after" },
  openGraph: { images: [home.src] },
};

const facts = [
  ["Client", "Amara and Daniel, a fictional couple"],
  ["Event", "A destination wedding in Cape Town"],
  ["Guests", "37 invited households from several countries"],
  ["Built", "Website, invitations, replies and planner's workspace"],
];

const what = [
  ["A guest loses their link", "They ask for it by email. The page gives the same answer whether or not that address is invited, so nobody can use it to find out who's on the list.", "/ever-after/rsvp"],
  ["Someone wants to bring an extra person", "The form only offers the places on that invitation. If a guest asks, it explains the limit kindly and points them to the planner.", "/ever-after/i/FKM7Q4XW9D/reply"],
  ["A guest is invited to the ceremony but not the dinner", "Dinner is never mentioned to them, on their invitation or on the public pages. Nobody finds out by accident.", "/ever-after/i/MGE9P5DBYA"],
  ["Two people in a family reply at once", "The second person sees what the first one sent and chooses what to do. Nothing is overwritten silently.", "/ever-after/i/KFR6W3HJTX/reply"],
  ["A guest says yes, then has to say no", "Their dinner seat is released, the planner is told why it matters, and the earlier answer is kept in case it was a mistake.", "/ever-after/i/PRM4T7ZGSN/reply"],
  ["The phone has no signal", "Answers are kept on the phone and clearly marked as not sent. A pass that's been opened once still opens offline.", "/ever-after/i/PRM4T7ZGSN/pass"],
  ["The wind moves the ceremony indoors", "Everyone invited to it sees the new place beside the old one, so they know which message to trust.", "/ever-after/planner/messages"],
  ["A child is seated away from their parents", "The planner is warned, even though nobody reported it.", "/ever-after/planner/seating"],
  ["The door team welcomes the wrong person", "They can undo it in one tap. The correction is recorded, not hidden.", "/ever-after/planner/door"],
];

const Shot = ({ src, alt, sizes, className = "" }: { src: StaticImageData; alt: string; sizes: string; className?: string }) => <Image src={src} alt={alt} sizes={sizes} placeholder="blur" className={`h-auto w-full ${className}`} />;
const Phone = ({ src, alt, note }: { src: StaticImageData; alt: string; note: string }) => (
  <figure><div className="overflow-hidden rounded-[1.75rem] border-[6px] border-navy bg-navy"><Shot src={src} alt={alt} sizes="(min-width: 1024px) 280px, 45vw" /></div><figcaption className="mt-4">{note}</figcaption></figure>
);

export default function EverAfterStudy() {
  return (
    <>
      <header className="bg-[#1f3d36] text-white">
        <div className="wrap pt-14 md:pt-20">
          <p className="font-semibold text-mint">Independent concept project, created by The Event Link</p>
          <h1 className="mt-4 text-5xl leading-none md:text-7xl">The Ever After</h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl">A wedding website that looks after guests from the first envelope to the garden gate, and gives the planner one calm place to run it all.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <DemoLink href={sampleEnvelope} className="button bg-teal text-navy hover:bg-mint">Open the live demo</DemoLink>
            <DemoLink href="/ever-after/planner" className="button border border-white hover:bg-white hover:text-navy">See the planner&apos;s side</DemoLink>
          </div>
        </div>
        <div className="wrap mt-12 md:mt-16"><div className="max-h-[42rem] overflow-hidden rounded-t-xl"><Image src={home} alt="The wedding home page: Amara and Daniel's names in tall letters above a vintage painting of arum lilies by the sea" sizes="(min-width: 1280px) 1180px, 94vw" preload className="h-auto w-full" /></div></div>
      </header>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <h2 className="title">Overview</h2>
          <p className="mt-5 text-lg text-slate">Amara and Daniel are marrying in Cape Town, and their guests are flying in from several countries. Some are invited for the whole weekend and some for the ceremony only. Some answer everything by phone, and some have never replied to an invitation online.</p>
          <p className="mt-4 text-lg text-slate">Their planner&apos;s worry is the hundred small messages in between: &ldquo;What time again?&rdquo; &ldquo;Can I bring my cousin?&rdquo; &ldquo;Did you get my reply?&rdquo;</p>
        </div>
        <dl className="divide-y divide-line self-start border-y border-line">{facts.map(([k, v]) => <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 py-3.5"><dt className="text-slate">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
      </section>

      <section className="band bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="title">The brief</h2>
            <p className="mt-5 text-lg text-slate">The couple want something beautiful and personal. The planner wants something organized that won&apos;t let her down. Neither should have to give way.</p>
            <ul className="mt-6 space-y-3">{["Every guest sees only what they're invited to", "A reply takes about two minutes, on any phone", "Private needs reach the planner and nobody else", "Changes reach the right people, with the old plan beside the new one", "The planner always knows what changed, when and who did it"].map((t) => <li key={t} className="border-l-4 border-teal pl-4">{t}</li>)}</ul>
          </div>
          <div>
            <h2 className="title">Our approach</h2>
            <p className="mt-5 text-lg text-slate">We started with the couple&apos;s story. They met when a cable car was closed for wind, then wrote to each other for three years. So the wedding arrives by post: painted postcards of Cape Town, handwriting, a wax seal.</p>
            <p className="mt-4 text-lg text-slate">Then we wrote down everything that could go wrong between the invitation and the last dance, and designed an answer for each before drawing a single screen. The list further down this page came from that work.</p>
            <p className="mt-4 text-lg text-slate">Functionality comes first. Four short links replace the usual hidden menu, larger text is one tap away, and the planner&apos;s number is on every guest page.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="title">The experience</h2>
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
            <Shot src={envelope} alt="A paper envelope lined with a painting, with the invitation card sliding out" sizes="(min-width: 1024px) 740px, 92vw" className="rounded-xl" />
            <div><h3 className="text-2xl">An envelope with their name on it</h3><p className="mt-3 text-slate">Each guest&apos;s link opens a 3D envelope addressed to them. It turns over, the seal lifts and the card slides out. Older phones and people who prefer less motion get a still version, and anyone can skip it.</p></div>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8">
            <Phone src={card} alt="Thomas's invitation on a phone" note="The invitation, with one clear next step" />
            <Phone src={reply} alt="The reply form with one family member's choices" note="Each person answers for themselves" />
            <Phone src={change} alt="A notice showing the ceremony's old and new location" note="A change, shown beside the old plan" />
            <Phone src={pass} alt="A full-screen entry pass with a QR code" note="An entry pass that works offline" />
          </div>
        </div>
      </section>

      <section className="band bg-navy text-white">
        <div className="wrap">
          <h2 className="title max-w-3xl">The other half is for the planner</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <figure><Shot src={planner} alt="The planner's overview: guest totals, items needing attention and kitchen numbers" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">The overview starts with what needs a decision, and says why each item matters.</figcaption></figure>
            <figure><Shot src={seating} alt="The seating plan with round tables and one guest selected" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">Choose a guest, then a table. No dragging, so it works with a thumb or a keyboard.</figcaption></figure>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-20">
        <div>
          <h2 className="title">The technology</h2>
          <p className="mt-5 text-slate">The demo keeps all its data in your own browser, so you can change anything without affecting other visitors. For a real wedding, the same rules would run on a secure server with sign-in for the team and real message delivery.</p>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {[
            ["Website and workspace", "Next.js, React and TypeScript, designed for phones first"],
            ["The envelope", "Three.js, loaded only on devices that can show it"],
            ["Guest list rules", "Kept separate from the screens and covered by automated tests, including every case below that changes the list"],
            ["Offline", "Opened invitations and passes are stored on the guest's phone"],
            ["Privacy", "Three levels of access, private links and exports that leave out what each person shouldn't see"],
            ["Accessibility", "Keyboard and screen reader support, larger text, reduced motion and printable passes"],
          ].map(([k, v]) => <div key={k} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[12rem_1fr]"><dt className="font-semibold">{k}</dt><dd className="text-slate">{v}</dd></div>)}
        </dl>
      </section>

      <section className="band bg-paper">
        <div className="wrap">
          <h2 className="title max-w-3xl">Beyond the obvious</h2>
          <p className="mt-4 max-w-2xl text-lg text-slate">We don&apos;t just design for what should happen. We design for what could happen. You can try each of these in the demo.</p>
          <ul className="mt-10 border-b border-line">
            {what.map(([q, a, href]) => (
              <li key={q} className="grid gap-x-10 gap-y-2 border-t border-line py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto]">
                <h3 className="text-xl">{q}</h3>
                <p className="text-slate">{a}</p>
                <DemoLink href={href} about={q} className="inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-teal-ink underline underline-offset-4">Try it</DemoLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap band grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="title">Explore the experience</h2>
          <ol className="mt-6 space-y-5">
            {[["Open an envelope", sampleEnvelope, "You're Thomas, who may bring one guest."], ["Send a reply", "/ever-after/i/THR2V8NCPK/reply", "Try leaving something out first."], ["Switch to the planner", "/ever-after/planner", "Find the reply you just sent, then give Thomas a table."]].map(([t, h, d], n) => (
              <li key={t} className="flex gap-5"><span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-navy font-display font-bold text-white">{n + 1}</span><span><DemoLink href={h} className="inline-flex min-h-11 items-center gap-1.5 text-lg font-semibold underline underline-offset-4">{t}</DemoLink><span className="block text-slate">{d}</span></span></li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="title">The result</h2>
          <p className="mt-5 text-lg text-slate">A complete guest journey in one place: invitation, reply, travel, changes, entry pass, seating and arrivals. The planner can handle the exceptions without leaving it.</p>
          <p className="mt-4 text-lg text-slate">This is a concept, so there are no client results to report. What you can judge is the thinking, and whether it holds up when you try to break it.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
