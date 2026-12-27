import type { Metadata } from "next";
import clash from "@/assets/entrypoint/clash.jpg";
import door from "@/assets/entrypoint/door.jpg";
import live from "@/assets/entrypoint/live.jpg";
import admit from "@/assets/entrypoint/phone-admit.jpg";
import offline from "@/assets/entrypoint/phone-offline.jpg";
import pass from "@/assets/entrypoint/phone-pass.jpg";
import used from "@/assets/entrypoint/phone-used.jpg";
import { entrypointRecording } from "@/components/concepts";
import { DemoLink } from "@/components/demo-link";
import { FinalCta } from "@/components/sections";
import { Facts, Goals, Phone, Shot, Technology, TrySteps, WhatIf } from "@/components/study";

const at = "/entrypoint/door";

export const metadata: Metadata = {
  title: "EntryPoint: a check-in concept",
  description: "Door check-in for a 2,000-guest awards evening: one clear answer for every scan, doors that keep working without internet, a supervisor's queue and a live arrivals screen. An independent concept project.",
  alternates: { canonical: "/work/entrypoint" },
  openGraph: { images: [door.src] },
};

const facts = [
  ["Client", "Meridian Live Productions, a fictional producer"],
  ["Event", "An awards and networking evening in Lagos"],
  ["Size", "2,000 invited guests, six doors and four areas"],
  ["Built", "Guest pass, door screen, supervisor's queue and live arrivals"],
];

const what = [
  ["A pass has already been used", "The screen turns amber and says where and when it was used. The door team is told what to do next: check ID, and call a supervisor.", `${at}?show=used`],
  ["A pass has been copied or altered", "Every pass carries a seal that only the organizer can make. A changed one is refused in red, with a button to find the guest by name.", `${at}?show=copied`],
  ["A guest can't find their pass", "Search by name, company, phone or the code on the invitation. It copes with short names and spelling mistakes. Try \"seun olanrewaju\".", `${at}?tab=find`],
  ["Somebody isn't on the list", "The door team doesn't have to decide. They note who the person says they're with, and a supervisor approves or declines from their own screen.", `${at}?tab=walk`],
  ["A guest tries a door they're not invited through", "The VIP lounge door shows which areas this guest can enter and points them there. A supervisor can still let them in, with a PIN and a reason.", `${at}?door=vip-1&show=guest`],
  ["A pass was cancelled before the night", "It's refused, and the screen says a new pass was sent, so the door team knows what to ask for.", `${at}?show=cancelled`],
  ["The wrong person is checked in", "The Admit screen has a \"Wrong person?\" button. A supervisor takes the check-in back with a PIN and a reason, the guest can come in again, and both steps stay on the record.", `${at}?show=nominee`],
  ["The venue internet drops", "The door carries on from the copy of the guest list it already holds, shows clearly that it has no signal, and saves each scan to send later.", at],
  ["Two doors admit the same pass while one had no signal", "No door without signal can know what the others have seen. So when it reconnects, the clash goes to a supervisor with both scans side by side. It's never hidden.", "/entrypoint/supervisor"],
];

export default function EntryPointStudy() {
  return (
    <>
      <header className="bg-[#e3f79a]">
        <div className="wrap pt-14 md:pt-20">
          <p className="font-semibold">Independent concept project, created by The Event Link</p>
          <h1 className="mt-4 text-5xl leading-none md:text-7xl">EntryPoint</h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl">Two thousand guests, six doors and one hour to get everyone inside. Each scan gets one clear answer, and the doors keep working when the internet doesn&apos;t.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <DemoLink href={`${at}?show=nominee`} className="button bg-navy text-white hover:bg-white hover:text-navy">Open the live demo</DemoLink>
            <DemoLink href="/entrypoint/live" className="button border border-navy hover:bg-navy hover:text-white">See the organizer&apos;s side</DemoLink>
          </div>
        </div>
        <div className="wrap mt-12 pb-14 md:mt-16 md:pb-20">{entrypointRecording}</div>
      </header>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <h2 className="title">Overview</h2>
          <p className="mt-5 text-lg text-slate">Meridian Live Productions is hosting an awards evening for 2,000 people: nominees, sponsors, press, VIPs and their guests. Most of them arrive in the same hour, dressed for the occasion and not expecting to queue.</p>
          <p className="mt-4 text-lg text-slate">The door is where a guest list meets real life. Phones run out of battery, passes get forwarded, someone brings a colleague who was never invited, and the venue&apos;s internet struggles under two thousand phones. The door team needs an answer in a second, and the organizer needs to trust the count.</p>
        </div>
        <Facts items={facts} />
      </section>

      <section className="band bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="title">The brief</h2>
            <p className="mt-5 text-lg text-slate">Get every guest through the right door quickly, and never leave the door team guessing.</p>
            <Goals items={["A guest opens their pass, shows it and walks in", "Door staff can read the answer at arm's length, in any light", "Each area lets in only the people invited to it", "When something is wrong, the screen says what to do next", "A door with no signal keeps working, and nothing it did is lost", "The organizer sees arrivals, doors and problems as they happen"]} />
          </div>
          <div>
            <h2 className="title">Our approach</h2>
            <p className="mt-5 text-lg text-slate">We designed the door screen for the person holding it: standing up, one hand free, a queue in front of them. So the answer fills the screen in one colour with one word. Green is admit, amber is wait and red is stop. An icon and the word say the same thing, so nobody depends on colour alone.</p>
            <p className="mt-4 text-lg text-slate">Then we listed everything that goes wrong at a door and gave each case its own answer and its own next step. Door staff never see an error code. Anything that needs judgement goes to a supervisor, who has their own queue and a PIN.</p>
            <p className="mt-4 text-lg text-slate">The organizer&apos;s screen is the opposite: dark, calm and made to be read from across a control room. It shows who&apos;s in, who&apos;s still expected, which doors are busy and what&apos;s waiting for a decision.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="title">The experience</h2>
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
            <Shot src={door} alt="The door screen on a tablet. A green panel says Admit, with the guest's name, VIP category, table and a note to walk him to the VIP lounge" sizes="(min-width: 1024px) 740px, 92vw" className="rounded-xl border border-line" />
            <div><h3 className="text-2xl">One answer, readable from arm&apos;s length</h3><p className="mt-3 text-slate">The name is there to check against the person. The category, table and areas are there so the door team can point the way. A note from the organizer appears only when there is one.</p></div>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8">
            <Phone src={pass} alt="A guest's pass on a phone, with a QR code, their name, category and the areas they can enter" note="A pass the guest can save as a picture" />
            <Phone src={admit} alt="A green Admit screen for a nominee, with her table and award category" note="Admitted, with where to send her" />
            <Phone src={used} alt="An amber Already used screen showing the door and time of the first scan" note="Used before, with where and when" />
            <Phone src={offline} alt="The door screen with a No signal label, still admitting a guest" note="No signal, still working" />
          </div>
        </div>
      </section>

      <section className="band bg-navy text-white">
        <div className="wrap">
          <h2 className="title max-w-3xl">Behind the doors, one honest count</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <figure><Shot src={live} alt="The organizer's live screen: guests in the building, still expected, arriving now, a chart of arrivals, and each door with its device status" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">Arrivals as they happen: who&apos;s in, which doors are busy and which devices have dropped off.</figcaption></figure>
            <figure><Shot src={clash} alt="A supervisor's review card showing one pass admitted at two doors, with both times and a choice of outcomes" sizes="(min-width: 1024px) 580px, 92vw" className="rounded-lg" /><figcaption className="mt-4 text-white/85">One pass, two doors. The supervisor sees both scans and records what they decided.</figcaption></figure>
          </div>
          <div className="mt-14 grid gap-10 md:grid-cols-2">
            <div><h3 className="text-2xl">Supervisors</h3><p className="mt-3 text-white/85">A queue of the cases that need a person: repeat scans, guests who aren&apos;t on the list and clashes from doors that were offline. Every decision, override and correction is written down with a name, a time and a reason.</p><DemoLink href="/entrypoint/supervisor" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Open the supervisor&apos;s queue</DemoLink></div>
            <div><h3 className="text-2xl">Four areas, one pass</h3><p className="mt-3 text-white/85">The main entrance, VIP lounge, awards hall and after-party each have their own door, opening time and guest list. A guest carries one pass, and each door knows whether it&apos;s for them.</p><DemoLink href={`${at}?door=vip-1&show=vip`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Stand at the VIP lounge door</DemoLink></div>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-20">
        <div>
          <h2 className="title">The technology</h2>
          <p className="mt-5 text-slate">The demo keeps its data in your own browser and plays the evening from an invented guest list, so nothing you do affects other visitors. A real evening would run the same rules on a secure server. The server would sign each pass, give each device its own sign-in and have the final say when two doors scan the same pass.</p>
        </div>
        <Technology items={[
          ["Door, supervisor and live screens", "Next.js, React and TypeScript, designed for phones, tablets and a control-room screen"],
          ["Scanning", "The device's own camera reads the QR code in the browser, with nothing to install. A code can also be typed"],
          ["Passes", "Each code carries a seal, so a made-up or altered one is refused even without internet"],
          ["Door rules", "Kept separate from the screens and covered by automated tests, including repeat scans, wrong doors, overrides and offline clashes"],
          ["Without signal", "Each door holds a copy of the list and a queue of its own scans. Reconnecting sends them and flags anything that clashes"],
          ["The record", "Every admit, refusal, override and correction is kept with who did it, where and when"],
          ["Accessibility", "Large type, strong contrast, icons with every colour, keyboard and screen reader support, and a table behind the chart"],
        ]} />
      </section>

      <WhatIf items={what} />

      <section className="wrap band grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="title">Explore the experience</h2>
          <TrySteps items={[
            ["Work the door", `${at}?show=nominee`, "Adaeze is admitted. Then open the Concept panel and hold up the other sample passes."],
            ["Lose the signal", at, "In the Concept panel, follow the four steps under \"When the signal drops\"."],
            ["Be the supervisor", "/entrypoint/supervisor", "The PIN is 2580. Settle what's waiting, and read the record."],
          ]} />
          <p className="mt-6 text-slate">The screens read like the real product, so the concept notes live behind the small Concept button. With two devices, open a guest&apos;s pass on one and scan it with the other&apos;s camera.</p>
        </div>
        <div>
          <h2 className="title">The result</h2>
          <p className="mt-5 text-lg text-slate">A pass, a door screen, a supervisor&apos;s queue and a live arrivals screen that share one record. Whatever happens at a door, somebody is told what to do next, and it&apos;s written down.</p>
          <p className="mt-4 text-lg text-slate">This is a concept, so there are no client results to report. The guests, the companies and the numbers are invented. What you can judge is the thinking, and whether it holds up when you try to break it.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
