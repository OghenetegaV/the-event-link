import type { Metadata } from "next";
import Link from "next/link";
import { help } from "@/nexus/model";
import { PageTop } from "@/nexus/ui";
import { VenueExplorer } from "@/nexus/venue-explorer";
export const metadata: Metadata = { title: "Venue", description: "Explore the summit venue in 3D or on a flat plan, find step-free routes and plan your journey." };

const travel = [
  ["By train", "The Elizabeth line and the DLR both stop at Custom House, about 15 minutes from Liverpool Street. Both have step-free access from street to platform. Allow ten minutes on foot from there."],
  ["By air", "London City Airport is a short taxi or DLR ride away. From Heathrow, the Elizabeth line runs across London without needing the Underground."],
  ["By car", "There are eight blue badge spaces beside the entrance. Reserve one through the help desk. There's no other parking on site."],
  ["By bike", "Covered racks for 120 bikes on Tidal Lane, with cameras. Bring your own lock."],
];
const access = [
  ["Moving around", "Every room is step-free. Stewards at the lift give priority to anyone who needs it."],
  ["Hearing and reading", "Main Hall, Hall Two and the Studio have hearing loops and live captions. The programme works with screen readers."],
  ["Taking a break", "Two quiet rooms upstairs, with low light and no announcements. No need to explain why."],
  ["Bringing help", "Carers and interpreters come free. Add them under access needs when you register."],
];
const faqs = [
  ["What does it cost?", "Nothing for attendees. Sponsors and exhibitors pay for the summit."],
  ["Do I have to choose sessions in advance?", "Only workshops, because they have 36 places each. For everything else, saving a session keeps it in your schedule, and seats are first come, first served."],
  ["What if a session I saved is moved or cancelled?", "Your schedule updates itself and we send you one message with the old and new details. If the change makes two of your sessions overlap, we point it out and suggest something else."],
  ["I've lost my link. How do I get back in?", "Open My summit and type the email you registered with. We'll send you a new link."],
  ["Will my pass work without a signal?", "Yes, once you've opened My summit on your phone. If your phone is flat, give your name at registration and bring photo ID."],
  ["Who can see my details?", "Only the organizers. Other attendees can't find you, and exhibitors can't keep your details, unless you switch those on yourself."],
  ["Can I send a colleague instead?", "Cancel your place and ask them to register. If there's a waiting list, the place goes to the next person on it."],
  ["Will sessions be recorded?", "Talks in Main Hall and Hall Two are. Workshops aren't, so people can speak freely."],
];
export default function Page() {
  return (
    <>
      <PageTop eyebrow="Venue and travel" title="Albion Dock Halls"><p>Royal Albert Way, Royal Docks, London E16. Doors open at 08:30. Find your room before you arrive.</p></PageTop>
      <section className="page" aria-label="Explore the building"><VenueExplorer /></section>
      <section className="page gap-y grid gap-x-20 gap-y-16 lg:grid-cols-2">
        {[["Getting here", travel], ["Access", access]].map(([title, rows]) => <div key={title as string}><h2 className="h2 mb-8">{title as string}</h2><dl className="border-b border-edge">{(rows as string[][]).map(([a, b]) => <div key={a} className="grid gap-x-8 gap-y-1 border-t border-edge py-5 sm:grid-cols-[9rem_1fr]"><dt className="eyebrow pt-1">{a}</dt><dd>{b}</dd></div>)}</dl></div>)}
      </section>
      <section id="questions" className="scroll-mt-20 border-t border-edge"><div className="page gap-y grid gap-10 lg:grid-cols-[1fr_1.7fr]">
        <div><h2 className="h2">Questions</h2><p className="mt-4 muted">Not here? Call the help desk on {help.phone}.</p></div>
        <div className="border-b border-edge">{faqs.map(([q, a]) => <details key={q} className="group border-t border-edge"><summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">{q}<span aria-hidden="true" className="text-2xl font-normal leading-none text-ash transition-transform duration-300 group-open:rotate-45">+</span></summary><p className="max-w-2xl pb-6 muted">{a}</p></details>)}</div>
      </div></section>
      <section className="border-t border-edge"><div className="page gap-y flex flex-wrap items-end justify-between gap-8"><h2 className="h1">See you<br />in October</h2><Link href="/nexus/register" className="btn">Register</Link></div></section>
    </>
  );
}
