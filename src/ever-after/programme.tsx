"use client";
import Link from "next/link";
import { clock, longDay } from "./format";
import { InvitationLink } from "./invitation-link";
import { findInvitation } from "./logic";
import { events as original, type EventChange, type WeddingEvent } from "./model";
import { useDevice, useReady, useWedding } from "./store";

export function EventRow({ event, change, going }: { event: WeddingEvent; change?: EventChange; going?: string }) {
  return (
    <li className="grid gap-x-10 gap-y-2 border-t border-rule py-7 sm:grid-cols-[11rem_1fr]">
      <p><span className="display block text-3xl">{clock(event.start)}</span><span className="text-moss">{longDay(event.start)}</span></p>
      <div>
        <h3 className="h3">{event.name}</h3>
        <p className="mt-1 font-medium">{event.place}, {event.area}</p>
        {change && (
          <p className="mt-3 border-l-4 border-bloom bg-shell px-4 py-3">
            <strong className="block">This has changed</strong>
            It was {clock(change.from.start)} at {change.from.place}.{change.from.start.slice(0, 10) !== change.to.start.slice(0, 10) && ` That was on ${longDay(change.from.start)}.`} {change.reason}
          </p>
        )}
        <p className="mt-3">{event.note}</p>
        <p className="mt-1 text-moss">What to wear: {event.dress[0].toLowerCase() + event.dress.slice(1)}</p>
        {going && <p className="mt-3 font-semibold">{going}</p>}
      </div>
    </li>
  );
}

/** Everyone sees the ceremony. The rest appears only on a device that has opened an invitation, and only the parts it includes. */
export function Programme() {
  const state = useWedding();
  const { mine } = useDevice();
  const found = findInvitation(state, mine);
  const known = useReady() && found.status === "found" ? found.invitation : null;
  if (known)
    return (
      <>
        <p className="mb-8">These are the parts you&apos;re invited to, {known.salutation}.</p>
        <ol>{state.events.filter((e) => known.events.includes(e.id)).map((e) => <EventRow key={e.id} event={e} change={state.changes.find((c) => c.id === e.id)} />)}</ol>
        <Link href={`/ever-after/i/${known.code}`} className="btn mt-4">Go to your invitation</Link>
      </>
    );
  const ceremony = original[1];
  return (
    <>
      <ol>
        <li className="grid gap-x-10 gap-y-2 border-t border-rule py-7 sm:grid-cols-[11rem_1fr]">
          <p><span className="display block text-3xl">{clock(ceremony.start)}</span><span className="text-moss">{longDay(ceremony.start)}</span></p>
          <div>
            <h3 className="h3">{ceremony.name}</h3>
            <p className="mt-1 font-medium">A garden in Constantia, Cape Town</p>
            <p className="mt-3">Please be seated by 15:15. There&apos;s a toast in the garden straight afterwards.</p>
          </div>
        </li>
      </ol>
      <div className="mt-2 border-t border-rule pt-8">
        <p className="mb-5 max-w-xl">Your invitation has the full address and timings for you. We keep them off the public pages so that only guests have them.</p>
        <InvitationLink />
      </div>
    </>
  );
}
