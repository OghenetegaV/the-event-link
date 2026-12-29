import type { Metadata } from "next";
import exhibit from "@/assets/beyond/exhibit.jpg";
import home from "@/assets/beyond/home.jpg";
import list from "@/assets/beyond/list.jpg";
import phoneExhibit from "@/assets/beyond/phone-exhibit.jpg";
import phoneList from "@/assets/beyond/phone-list.jpg";
import phoneLive from "@/assets/beyond/phone-live.jpg";
import phoneRoom from "@/assets/beyond/phone-room.jpg";
import desk from "@/assets/beyond/desk.jpg";
import room from "@/assets/beyond/room.jpg";
import { beyondRecording } from "@/components/concepts";
import { DemoLink } from "@/components/demo-link";
import { FinalCta } from "@/components/sections";
import { Facts, Goals, Phone, Shot, Technology, TrySteps, WhatIf } from "@/components/study";

const at = "/beyond";

export const metadata: Metadata = {
  title: "Beyond the Venue: a 3D online exhibition concept",
  description: "A design exhibition with no building: six rooms to walk through in 3D, twelve works to turn in your hands, makers to write to, and the same exhibition as a plain list for anyone who can't use 3D. An independent concept project.",
  alternates: { canonical: "/work/beyond-the-venue" },
  openGraph: { images: [home.src] },
};

const facts = [
  ["Client", "Form & Future Studio, a fictional curator"],
  ["Event", "An international design exhibition, held online for eleven days"],
  ["Size", "12 works, 12 makers, 6 rooms and 8 sessions"],
  ["Built", "A 3D exhibition, a list version, a visitor's page and an exhibitor's desk"],
];

const what = [
  ["The visitor's device can't draw 3D", "The rooms are replaced by the same six rooms as plain links, and every exhibit shows its photograph. Nothing is lost.", `${at}/exhibits`],
  ["Someone gets lost in the space", "The camera only ever rests in three places: the whole plan, a room, or one exhibit. A small plan in the corner and the Escape key always lead back.", `${at}/explore?space=showcase`],
  ["A visitor can't use a mouse", "Every room and exhibit in the scene is also a button beside it, in reading order. Objects can be turned with two buttons as well as by dragging.", `${at}/explore?exhibit=echo`],
  ["Motion makes a visitor unwell", "If their device asks for less motion, the camera cuts from place to place and nothing drifts or spins by itself.", `${at}/explore`],
  ["It's a phone with a slow connection", "The 3D code is only fetched on the pages that use it, shadows and sharpness drop on small screens, and drawing stops when the tab is hidden.", `${at}/explore?exhibit=tide`],
  ["A visitor misspells what they're looking for", "The search forgives one wrong letter and ignores accents, so \"alumnium\" still finds the aluminium chair.", `${at}/exhibits?q=alumnium`],
  ["Two talks on a visitor's list overlap", "Both are kept, the overlap is pointed out, and they're told every session can be watched again.", `${at}/programme#light`],
  ["Visitors are in different time zones", "Every time is shown in the visitor's own zone, and calendar files are written so a calendar puts them at the right hour anywhere.", `${at}/programme`],
  ["The same question is sent twice", "The second one is stopped, with a link to the first and its reply.", `${at}/exhibits/tide#ask`],
  ["A maker needs a visitor's email to reply", "Nothing is shared until the visitor ticks a box that says exactly who gets it and why.", `${at}/exhibits/tide#ask`],
  ["An exhibitor sends the wrong kind of 3D file", "It's checked before anything is sent: wrong type, empty or over 25 MB each get their own plain explanation.", `${at}/exhibitors`],
  ["A new model might be broken or unsuitable", "It goes to the curators first. The one on show stays up until the new one is approved.", `${at}/exhibitors`],
  ["A lounge table is full", "It says so and can't be joined. Tables stay at eight seats so everyone gets to speak.", `${at}/programme#lounge`],
];

export default function BeyondStudy() {
  return (
    <>
      <header className="bg-[#e9e6df]">
        <div className="wrap pt-14 md:pt-20">
          <p className="font-semibold">Independent concept project, created by The Event Link</p>
          <h1 className="mt-4 text-5xl leading-none md:text-7xl">Beyond the Venue</h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl">A design exhibition with no building. Visitors walk through six rooms in their browser, turn each object round, and write to the person who made it.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <DemoLink href={`${at}/explore?exhibit=tide`} className="button bg-navy text-white hover:bg-white hover:text-navy">Open the live demo</DemoLink>
            <DemoLink href={`${at}/exhibits`} className="button border border-navy hover:bg-navy hover:text-white">See it without 3D</DemoLink>
          </div>
        </div>
        <div className="wrap mt-12 pb-14 md:mt-16 md:pb-20">{beyondRecording}</div>
      </header>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <h2 className="title">Overview</h2>
          <p className="mt-5 text-lg text-slate">Form &amp; Future Studio curates an annual exhibition of new objects and materials. This year it has makers in eleven countries and no hall to put them in.</p>
          <p className="mt-4 text-lg text-slate">An online exhibition is usually a page of links. The studio wanted visitors to feel they had been somewhere: to move between rooms, stand in front of a piece, and leave having spoken to its maker.</p>
        </div>
        <Facts items={facts} />
      </section>

      <section className="band bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="title">The brief</h2>
            <p className="mt-5 text-lg text-slate">Make it feel like an exhibition, and make sure nobody is shut out of it.</p>
            <Goals items={["Six distinct spaces a visitor can move between without getting lost", "Objects that can be turned, recoloured and switched on", "A direct line from each exhibit to its maker", "Talks and films in a theatre, with a poll and questions", "A private desk where exhibitors edit their page and answer visitors", "The whole exhibition available without 3D, by keyboard and on a phone"]} />
          </div>
          <div>
            <h2 className="title">Our approach</h2>
            <p className="mt-5 text-lg text-slate">Free movement is where 3D websites lose people. So the camera here never wanders. It rests on the whole plan, on one room, or on one exhibit, and glides between them. A visitor always knows where they are and how to get back.</p>
            <p className="mt-4 text-lg text-slate">We built the plain version first. Every room, exhibit and session is an ordinary page with an ordinary address. The 3D exhibition sits on top of that, so if it can&apos;t load, the visitor still has all of it.</p>
            <p className="mt-4 text-lg text-slate">The look is a daylight gallery: paper white, black type, and colour only on the six rooms and the work itself.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="title">The experience</h2>
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
            <Shot src={room} alt="The Product showcase in 3D: a red wall with the room's name, and a lamp, a chair, stacking stools and a round speaker on white plinths, each with a label" sizes="(min-width: 1024px) 740px, 92vw" className="rounded-xl border border-line" />
            <div><h3 className="text-2xl">Six rooms, each its own colour</h3><p className="mt-3 text-slate">A gallery for new materials, a showcase of finished products, four installations, a theatre, a partners&apos; pavilion and a lounge. The colour tells you which room you&apos;re in before you&apos;ve read a word.</p><DemoLink href={`${at}/explore`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Start from the plan</DemoLink></div>
          </div>
          <div className="mt-14 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-14">
            <div><h3 className="text-2xl">Objects you can handle</h3><p className="mt-3 text-slate">Drag a piece to turn it. Try the lamp in four finishes and switch it on. A panel beside it gives the maker, a one-line description and the way to the full page. All twelve objects are modelled in code, so they load in moments.</p><DemoLink href={`${at}/explore?exhibit=tide`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Stand in front of the lamp</DemoLink></div>
            <Shot src={exhibit} alt="A red table lamp on a plinth in the 3D showcase, with a panel giving its maker, four colour finishes, buttons to turn it and a light switch" sizes="(min-width: 1024px) 740px, 92vw" className="rounded-xl border border-line" />
          </div>
          <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8">
            <Phone src={phoneExhibit} alt="The lamp in 3D on a phone, with its details on a sheet below" note="An exhibit, held in one hand" />
            <Phone src={phoneRoom} alt="The Networking lounge in 3D on a phone, with a table marked full" note="A room on a small screen" />
            <Phone src={phoneLive} alt="A live talk on a phone with a poll underneath" note="A live talk and its poll" />
            <Phone src={phoneList} alt="The list of exhibits on a phone, with a search box and room filters" note="The same exhibition, as a list" />
          </div>
        </div>
      </section>

      <section className="band bg-navy text-white">
        <div className="wrap">
          <h2 className="title max-w-3xl">The same exhibition, with or without 3D</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <figure><Shot src={list} alt="The list of all twelve exhibits with a search box, a filter for each room and a still picture of each object" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">Every work as a card, with a search that forgives a typo.</figcaption></figure>
            <figure><Shot src={desk} alt="The exhibitor's desk for Nord & Nook: views, saves and enquiries, a visitor's question with a reply box, and a form to send a new 3D model" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">The exhibitor&apos;s side: numbers, questions to answer and their own page.</figcaption></figure>
          </div>
          <div className="mt-14 grid gap-10 md:grid-cols-2">
            <div><h3 className="text-2xl">For visitors</h3><p className="mt-3 text-white/85">Save exhibits, plan sessions in their own time zone, vote in a live poll, ask speakers a question, take a seat at a small table, and find all of it again under My visit. Most of it works without signing in.</p><DemoLink href={`${at}/programme`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Open the programme</DemoLink></div>
            <div><h3 className="text-2xl">For exhibitors</h3><p className="mt-3 text-white/85">Each studio gets a private desk. They edit their page, answer visitors, see how often each piece is viewed and saved, and send a new 3D model for the curators to check before it goes on show.</p><DemoLink href={`${at}/exhibitors`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Open the exhibitor&apos;s desk</DemoLink></div>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-20">
        <div>
          <h2 className="title">The technology</h2>
          <p className="mt-5 text-slate">The demo keeps its data in your own browser and starts from an invented exhibition, so nothing you do affects other visitors, and no message or file leaves your device. A real exhibition would add a server with sign-in, storage and review for exhibitors&apos; models, a video service for the live sessions, and email delivery.</p>
        </div>
        <Technology items={[
          ["3D exhibition", "Three.js: one scene with six rooms, soft daylight and a camera that flies between fixed viewpoints"],
          ["Twelve objects", "Modelled in code, not downloaded, so there are no large files to wait for. Finishes and lights change live"],
          ["Performance", "The 3D code loads only where it's used, quality drops on phones, and drawing pauses when nobody is looking"],
          ["Fallback", "If 3D can't start, the rooms become links and each exhibit shows a still taken from its own model"],
          ["Pages", "Next.js, React and TypeScript. Every exhibit and session has its own address, so it can be shared and found"],
          ["Search", "Looks through titles, makers, cities, materials and facts, forgiving one wrong letter and any accents"],
          ["Rules and tests", "Enquiries, polls, seats, time zones, uploads and search are kept apart from the screens and covered by automated tests"],
          ["Accessibility", "Keyboard and screen reader support throughout, labels with every colour, and reduced motion respected"],
        ]} />
      </section>

      <WhatIf items={what} />

      <section className="wrap band grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="title">Explore the experience</h2>
          <TrySteps items={[
            ["Handle the lamp", `${at}/explore?exhibit=tide`, "Drag it round, try it in Ink and Moss, and switch the light on. Then press Next for the chair."],
            ["Ask its maker", `${at}/exhibits/tide#ask`, "Send Nord & Nook a question. Then open the exhibitor's desk, sign in and answer it yourself."],
            ["Lose the 3D", `${at}/exhibits?q=alumnium`, "The same twelve works as a list, found by a search with a spelling mistake in it."],
          ]} />
          <p className="mt-6 text-slate">The pages read like the real exhibition, so the concept notes and a reset button live behind the small Concept button.</p>
        </div>
        <div>
          <h2 className="title">The result</h2>
          <p className="mt-5 text-lg text-slate">An exhibition people can walk through from anywhere, with a way to handle each object and reach its maker, and a complete plain version for anyone whose device or body doesn&apos;t get on with 3D.</p>
          <p className="mt-4 text-lg text-slate">This is a concept, so there are no client results to report. The studio, the makers, their work and the partners are invented, and the speakers&apos; portraits are AI-generated. What you can judge is the thinking, and whether it holds up when you try to break it.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
