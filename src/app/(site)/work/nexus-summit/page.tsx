import type { Metadata } from "next";
import control from "@/assets/nexus/control.jpg";
import home from "@/assets/nexus/home.jpg";
import move from "@/assets/nexus/move.jpg";
import change from "@/assets/nexus/phone-change.jpg";
import clash from "@/assets/nexus/phone-clash.jpg";
import pass from "@/assets/nexus/phone-pass.jpg";
import register from "@/assets/nexus/phone-register.jpg";
import { nexusRecording } from "@/components/concepts";
import { DemoLink } from "@/components/demo-link";
import { FinalCta } from "@/components/sections";
import { Facts, Goals, Phone, Shot, Technology, TrySteps, WhatIf } from "@/components/study";

/** Signs the visitor in as Maya, a sample attendee. */
const maya = "/nexus/me?code=MAYA2K7Q";

export const metadata: Metadata = {
  title: "Nexus Summit: a conference concept",
  description: "One platform for a three-day summit: six kinds of registration, a programme that tells people when it changes, portals for attendees, speakers and partners, and a 3D venue. An independent concept project.",
  alternates: { canonical: "/work/nexus-summit" },
  openGraph: { images: [home.src] },
};

const facts = [
  ["Client", "Nexus Global Events, a fictional organizer"],
  ["Event", "A three-day technology summit in London"],
  ["Size", "Room for 1,500 people, 36 sessions and 5 halls"],
  ["Built", "Website, registration, three portals, 3D venue and control panel"],
];

const what = [
  ["A talk outgrows its room", "The organizer is warned weeks ahead, because more people have saved it than the room can seat. The control panel suggests rooms and times that are really free.", "/nexus/control/programme?open=heat-map"],
  ["A session moves after people have saved it", "Everyone who saved it gets one message, and sees the new place beside the old one with the reason. Nobody else is bothered.", maya],
  ["Two saved sessions overlap", "The schedule asks which one to keep. It never drops one quietly.", maya],
  ["The organizer double-books a hall or a speaker", "The change is refused, and the panel names the session that's in the way.", "/nexus/control/programme?open=heat-map"],
  ["A workshop is full", "People join a queue. When somebody gives up a place, it goes to the first person in line and they're told.", "/nexus/programme/ws-prompt-audit"],
  ["Somebody registers twice", "They're sent their existing pass. There's no second record, and the page doesn't show their details to whoever typed the address.", "/nexus/register"],
  ["A visitor doesn't want exhibitors to have their details", "Scanning their badge gives the exhibitor nothing. If they agree and later change their mind, their details disappear from every exhibitor's list.", `${maya}#people`],
  ["The venue internet drops", "A schedule and pass that have been opened once still work. The page says plainly that the programme may have moved since.", `${maya}#pass`],
  ["The calendar on their phone is out of date", "The schedule notices that an older version was downloaded. Opening the new file replaces the old entries and removes cancelled sessions.", maya],
  ["The 3D building won't load", "The same building appears as a flat plan with a searchable list of every room and stand. Phones start there.", "/nexus/visit"],
];

export default function NexusStudy() {
  return (
    <>
      <header className="bg-[#bfeedd]">
        <div className="wrap pt-14 md:pt-20">
          <p className="font-semibold">Independent concept project, created by The Event Link</p>
          <h1 className="mt-4 text-5xl leading-none md:text-7xl">Nexus Summit</h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl">Conference programmes change until the last minute. This one tells the right people, shows them what&apos;s different, and gets them to the right room.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <DemoLink href="/nexus" className="button bg-navy text-white hover:bg-white hover:text-navy">Open the live demo</DemoLink>
            <DemoLink href="/nexus/control" className="button border border-navy hover:bg-navy hover:text-white">See the organizer&apos;s side</DemoLink>
          </div>
        </div>
        <div className="wrap mt-12 pb-14 md:mt-16 md:pb-20">{nexusRecording}</div>
      </header>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <h2 className="title">Overview</h2>
          <p className="mt-5 text-lg text-slate">Nexus Global Events is bringing attendees, speakers, sponsors, exhibitors and journalists to London for three days. Each group arrives with different rules, different questions and a different idea of what the summit is for.</p>
          <p className="mt-4 text-lg text-slate">A printed programme would be wrong before the doors opened. Speakers fall ill, halls swap, and a quiet talk turns out to be the one everybody wants. The organizer needs to change the plan without losing the people following it.</p>
        </div>
        <Facts items={facts} />
      </section>

      <section className="band bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="title">The brief</h2>
            <p className="mt-5 text-lg text-slate">One platform, from the first visit to the certificate, that feels like a leading international conference and still works in a crowded corridor.</p>
            <Goals items={["Each kind of guest has their own way in, with its own places and approval", "There is one programme, and every screen reads from it", "People hear about the changes that affect them, and only those", "Speakers and exhibitors can look after themselves", "The organizer starts each day with what needs a decision"]} />
          </div>
          <div>
            <h2 className="title">Our approach</h2>
            <p className="mt-5 text-lg text-slate">We began with a question people ask all day at a conference: &ldquo;Where should I be?&rdquo; So the home page is the building itself. Halls light up in the colour of their theme, and each point of light is one sample attendee going where they planned to go.</p>
            <p className="mt-4 text-lg text-slate">The site is dark, calm and built on a fine grid, so the building and the programme are what you notice. Each of the four themes has one colour. Yellow means the same theme on the building, in the programme and on your schedule, so you can find your way at a glance.</p>
            <p className="mt-4 text-lg text-slate">Then we built the programme as the heart of the system. Moving a session checks the hall, the speakers and the seats, shows who&apos;s affected, and asks for a reason before anyone is told.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="title">The experience</h2>
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
            <Shot src={home} alt="The summit home page with a 3D building. Three halls and a workshop are lit in different colours and full of points of light" sizes="(min-width: 1024px) 740px, 92vw" className="rounded-xl" />
            <div><h3 className="text-2xl">The whole day, in one building</h3><p className="mt-3 text-slate">Play the day and watch people move between sessions, or drag to any time. On the venue page, choosing a room shows what&apos;s on, how to get there and whether the route is step-free.</p></div>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8">
            <Phone src={register} alt="The registration form on a phone, with six ways to come" note="Six ways to come, each asking only what it needs" />
            <Phone src={clash} alt="A schedule asking which of two overlapping sessions to keep" note="An overlap, settled in one tap" />
            <Phone src={change} alt="A notice that a session is now in Hall Two, not Main Hall" note="A late change, with the old room and the reason" />
            <Phone src={pass} alt="Maya's pass with a QR code" note="A pass that works without internet" />
          </div>
        </div>
      </section>

      <section className="band bg-navy text-white">
        <div className="wrap">
          <h2 className="title max-w-3xl">Behind it, a calm place to make decisions</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <figure><Shot src={control} alt="The organizer's overview: two decisions needed now, items that can wait, and places used by each group" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">What needs a decision comes first, with the reason it matters. Everything else can wait.</figcaption></figure>
            <figure><Shot src={move} alt="A panel warning that 52 people would be turned away, with three free rooms and times" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">A popular talk needs a bigger room, so the panel offers the ones that are free.</figcaption></figure>
          </div>
          <div className="mt-14 grid gap-10 md:grid-cols-2">
            <div><h3 className="text-2xl">Speakers</h3><p className="mt-3 text-white/85">Send a biography, photo, slides and stage needs, see travel and hotel details, and message the team. The organizer sees who still owes what and can remind only those people.</p><DemoLink href="/nexus/speaker" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Open the speaker portal</DemoLink></div>
            <div><h3 className="text-2xl">Sponsors and exhibitors</h3><p className="mt-3 text-white/85">Look after a public profile, register a team within its allowance, find setup times for the stand, and collect contacts from visitors who agreed to share them.</p><DemoLink href="/nexus/partner" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Open the partner portal</DemoLink></div>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-20">
        <div>
          <h2 className="title">The technology</h2>
          <p className="mt-5 text-slate">The demo keeps its data in your own browser, so you can move sessions and approve people without affecting other visitors. It doesn&apos;t send real messages. A real summit would run the same rules on a secure server, with sign-in for each role and email delivery.</p>
        </div>
        <Technology items={[
          ["Website and portals", "Next.js, React and TypeScript, designed for phones and large screens"],
          ["The building", "Three.js. The 3D model and the flat plan are drawn from the same floor plan, so they always agree"],
          ["Programme rules", "Kept separate from the screens and covered by automated tests, including double bookings, queues and changes"],
          ["Calendar", "A standard calendar file that updates sessions already on a phone instead of adding copies"],
          ["Offline", "An opened schedule and pass are stored on the attendee's device"],
          ["Privacy", "Contact details are shared only with permission, which can be taken back at any time"],
          ["Accessibility", "Keyboard and screen reader support, reduced motion, step-free directions and a flat plan for everyone"],
        ]} />
      </section>

      <WhatIf items={what} />

      <section className="wrap band grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="title">Explore the experience</h2>
          <TrySteps items={[
            ["Be the organizer", "/nexus/control", "One talk has outgrown its room. Move it, and see how many people are told."],
            ["Be Maya, who saved that talk", maya, "The change is waiting for her, with your reason beside it."],
            ["Register yourself", "/nexus/register", "Use an invented name. Your pass appears straight away."],
          ]} />
          <p className="mt-6 text-slate">The summit&apos;s pages read like the real thing, so the concept notes live behind the small Concept button at the edge of every page. From there you can switch roles, jump to a day of the summit, find codes to try or turn the internet off.</p>
        </div>
        <div>
          <h2 className="title">The result</h2>
          <p className="mt-5 text-lg text-slate">Registration, programme, portals, venue and certificates that share one record. A change made once in the control panel reaches every schedule, room and message it touches.</p>
          <p className="mt-4 text-lg text-slate">This is a concept, so there are no client results to report. The people and the numbers are invented, and the speakers&apos; portraits are AI-generated. What you can judge is the thinking, and whether it holds up when you try to break it.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
