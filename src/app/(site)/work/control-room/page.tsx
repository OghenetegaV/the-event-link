import type { Metadata } from "next";
import budget from "@/assets/control/budget.jpg";
import map from "@/assets/control/map.jpg";
import overview from "@/assets/control/overview.jpg";
import phoneAlert from "@/assets/control/phone-alert.jpg";
import phoneMap from "@/assets/control/phone-map.jpg";
import phoneTask from "@/assets/control/phone-task.jpg";
import phoneWhatIf from "@/assets/control/phone-whatif.jpg";
import whatIf from "@/assets/control/whatif.jpg";
import { controlRoomRecording } from "@/components/concepts";
import { DemoLink } from "@/components/demo-link";
import { FinalCta } from "@/components/sections";
import { Facts, Goals, Phone, Shot, Technology, TrySteps, WhatIf } from "@/components/study";

const at = "/control-room";

export const metadata: Metadata = {
  title: "Control Room: an event operations concept",
  description: "One place to run a three-day festival: tasks, suppliers, programme, guests and budget, with alerts that say what to do, a what-if tool and a 3D map of the site. An independent concept project.",
  alternates: { canonical: "/work/control-room" },
  openGraph: { images: [overview.src] },
};

const facts = [
  ["Client", "Atlas Event Collective, a fictional agency"],
  ["Event", "A three-day corporate festival in Dubai"],
  ["Size", "4,400 places, 14 team members and 10 suppliers"],
  ["Built", "Eight workspaces, six roles, a what-if tool and a 3D site map"],
];

const what = [
  ["A supplier hasn't confirmed a delivery", "The alert says what's late, what can't start without it, who looks after that supplier and what they can do now.", at],
  ["Somebody ticks off a task too early", "A task knows what it's waiting for. Try to finish \"Hang the LED wall\" before the wall has arrived, and it says why it can't.", `${at}/team?open=t-led`],
  ["A session has no room two days before doors", "The programme shows it in its own column. Opening it lists the rooms that are free at that time, with their seats.", `${at}/programme?open=s-change`],
  ["The keynote speaker can't come", "The what-if tool shows every session she's in, the people expecting her and the first three things to do.", `${at}/what-if?kind=speaker&speaker=imani`],
  ["The stage wall arrives a day late", "It follows the chain: which tasks miss their deadline, by how long, and whether the stage is ready for the first session.", `${at}/what-if?kind=late&delivery=d-led`],
  ["A whole zone can't be used", "It lists the sessions that need a new room, the suppliers due there and the team who work there.", `${at}/what-if?kind=zone&zone=stage`],
  ["A request would take a budget line over its plan", "The request says by how much before anyone approves it, and how much contingency is left to cover it.", `${at}/budget`],
  ["Someone opens a page that isn't theirs", "A volunteer sees their own tasks and nothing about money or guests. Switch role in the Concept panel, then open the budget.", `${at}/budget`],
  ["A check-in scanner fails its test", "It's flagged against the registration lead, with one button to swap in the charged spare.", `${at}/guests`],
  ["Delegate places are almost gone", "The group turns amber with the places left, and a waiting list can be opened before anyone is turned away.", `${at}/guests`],
  ["There are too many alerts to read", "They're sorted into decide now, later today and watching. Anything can be set aside until tomorrow, and it stays on the record.", at],
];

export default function ControlRoomStudy() {
  return (
    <>
      <header className="bg-[#e7e2d6]">
        <div className="wrap pt-14 md:pt-20">
          <p className="font-semibold">Independent concept project, created by The Event Link</p>
          <h1 className="mt-4 text-5xl leading-none md:text-7xl">Control Room</h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl">One place to run a three-day festival. It shows each person what needs them today, and shows the director where a problem would spread before it happens.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <DemoLink href={at} className="button bg-navy text-white hover:bg-white hover:text-navy">Open the live demo</DemoLink>
            <DemoLink href={`${at}/map`} className="button border border-navy hover:bg-navy hover:text-white">Walk the site in 3D</DemoLink>
          </div>
        </div>
        <div className="wrap mt-12 pb-14 md:mt-16 md:pb-20">{controlRoomRecording}</div>
      </header>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <h2 className="title">Overview</h2>
          <p className="mt-5 text-lg text-slate">Atlas Event Collective runs several large events a year. Its teams plan them in spreadsheets, email threads, chat groups and a registration tool that doesn&apos;t talk to any of them.</p>
          <p className="mt-4 text-lg text-slate">Nothing is missing, but nothing is connected. Nobody can see that a late delivery will hold up the stage crew, the lighting, the sound check and Thursday&apos;s rehearsal, until it already has.</p>
        </div>
        <Facts items={facts} />
      </section>

      <section className="band bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="title">The brief</h2>
            <p className="mt-5 text-lg text-slate">Give the whole team one record of the event, without burying anyone in it.</p>
            <Goals items={["The director sees what needs a decision today, and nothing else first", "Every task has one owner, a deadline and the things it's waiting for", "Suppliers, deliveries, sessions and rooms sit in the same record as the tasks", "Each person sees only what their job needs. Money and guest details stay private", "Every alert says what happened, why it matters, who owns it and what to do", "The director can test a problem before it happens"]} />
          </div>
          <div>
            <h2 className="title">Our approach</h2>
            <p className="mt-5 text-lg text-slate">We started from the links between things. A task waits for a delivery, a delivery belongs to a supplier, a session needs a room and a speaker&apos;s slides. Once those links are recorded, the system can work out most of what a director worries about.</p>
            <p className="mt-4 text-lg text-slate">So alerts aren&apos;t written by hand. Control Room reads the record and raises one when something is late, unconfirmed or about to run out. Fix the cause and the alert goes away by itself.</p>
            <p className="mt-4 text-lg text-slate">The what-if tool uses the same links. It doesn&apos;t predict anything. It follows what&apos;s already recorded and shows who and what a change would reach.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="title">The experience</h2>
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
            <Shot src={overview} alt="The director's overview: four headline numbers, an alert that a speaker hasn't sent her slides with what to do about it, and a list of what's due next" sizes="(min-width: 1024px) 740px, 92vw" className="rounded-xl border border-line" />
            <div><h3 className="text-2xl">The day, in order of urgency</h3><p className="mt-3 text-slate">The first alert is open, with the reason it matters and the buttons to deal with it. The rest wait in a short list. Anything can be picked up by someone else or set aside until tomorrow.</p></div>
          </div>
          <div className="mt-14 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-14">
            <div><h3 className="text-2xl">The site, as a model you can turn</h3><p className="mt-3 text-slate">Seven zones, each coloured by its status. Choosing one shows who&apos;s working there, what&apos;s been raised, what&apos;s still to do and what&apos;s arriving. The same list sits beside the model for anyone who&apos;d rather read than look.</p><DemoLink href={`${at}/map`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Open the site map</DemoLink></div>
            <Shot src={map} alt="A 3D model of the festival site with labelled zones in red, amber and green, beside a panel for the main stage listing its team, alerts and open tasks" sizes="(min-width: 1024px) 740px, 92vw" className="rounded-xl border border-line" />
          </div>
          <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8">
            <Phone src={phoneAlert} alt="An alert on a phone: what happened, why it matters, who's responsible and two buttons" note="An alert that says what to do" />
            <Phone src={phoneTask} alt="A task on a phone, showing what it can't start until and what's waiting for it" note="A task and what it's waiting for" />
            <Phone src={phoneWhatIf} alt="A what-if result on a phone: four tasks would miss their deadline" note="A late delivery, followed through" />
            <Phone src={phoneMap} alt="The 3D site map on a phone with the zone list beneath it" note="The site map, in a pocket" />
          </div>
        </div>
      </section>

      <section className="band bg-navy text-white">
        <div className="wrap">
          <h2 className="title max-w-3xl">Ask &quot;what if?&quot; before it happens</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <figure><Shot src={whatIf} alt="The what-if tool: a late LED wall would make four tasks miss their deadline, with the sessions, people and suppliers affected and three first steps" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">A day&apos;s delay to one delivery, followed through every task that waits for it.</figcaption></figure>
            <figure><Shot src={budget} alt="The budget page: planned, committed and spent, each budget line as a bar, and three spending requests with what approving each would do" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">Each request says what approving it would do to its budget line.</figcaption></figure>
          </div>
          <div className="mt-14 grid gap-10 md:grid-cols-2">
            <div><h3 className="text-2xl">Five questions it can answer</h3><p className="mt-3 text-white/85">A delivery is late. A speaker can&apos;t come. A zone can&apos;t be used. More people register. A session overruns. Each answer lists the tasks, sessions, people and suppliers involved, then suggests first steps that can be added to the board with one button.</p><DemoLink href={`${at}/what-if?kind=late&delivery=d-led`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Try a late delivery</DemoLink></div>
            <div><h3 className="text-2xl">Six roles, six views</h3><p className="mt-3 text-white/85">The director sees everything. The finance lead sees the money. The registration lead sees guests and their needs by name. A volunteer sees their own tasks. Costs never appear on a page for someone who shouldn&apos;t see them.</p><DemoLink href={`${at}/budget`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Open the budget</DemoLink></div>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-20">
        <div>
          <h2 className="title">The technology</h2>
          <p className="mt-5 text-slate">The demo keeps its data in your own browser and starts from an invented festival, so nothing you do affects other visitors. A real system would run the same rules on a secure server, with a sign-in for each person, so the limits on each role are enforced there and not only on the screen.</p>
        </div>
        <Technology items={[
          ["Eight workspaces", "Next.js, React and TypeScript, laid out for a desk, a tablet on site and a phone"],
          ["One record", "Tasks, deliveries, suppliers, sessions, rooms, guests and budget lines are linked, so a change in one shows up in the others"],
          ["Alerts", "Worked out from the record and sorted into three levels. Fixing the cause clears the alert and finishes its task"],
          ["What-if tool", "Follows the recorded links and changes nothing until you add its suggested tasks"],
          ["Roles", "One table of who can see and change what, checked on every page and every action"],
          ["3D site map", "Three.js, with a labelled list beside it and a plain version if 3D isn't available"],
          ["Rules and tests", "The rules are kept apart from the screens and covered by automated tests, including dependencies, permissions and budget limits"],
          ["Accessibility", "Keyboard and screen reader support, an icon or label with every colour, and a table behind the chart"],
        ]} />
      </section>

      <WhatIf items={what} />

      <section className="wrap band grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="title">Explore the experience</h2>
          <TrySteps items={[
            ["Clear an alert", at, "Press \"Slides received\" on the first alert. It disappears, and so does the task behind it."],
            ["Run a what-if", `${at}/what-if?kind=late&delivery=d-led`, "Drag \"How late?\" down to two hours and watch the trouble shrink. Then add the first steps to the board."],
            ["Change seats", `${at}/budget`, "Open the Concept panel and become a volunteer. The budget closes, and the menu gets shorter."],
          ]} />
          <p className="mt-6 text-slate">The screens read like the real product, so the concept notes and the role switcher live behind the small Concept button.</p>
        </div>
        <div>
          <h2 className="title">The result</h2>
          <p className="mt-5 text-lg text-slate">Tasks, suppliers, programme, guests and budget in one record, with a view for each role. When something slips, the people it affects can see it, and the director can see how far it would spread.</p>
          <p className="mt-4 text-lg text-slate">This is a concept, so there are no client results to report. The festival, the team and the numbers are invented, and the portraits are AI-generated. What you can judge is the thinking, and whether it holds up when you try to break it.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
