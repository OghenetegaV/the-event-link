"use client";
import Link from "next/link";
import { findInvitation } from "./logic";
import { setDevice, useDevice, useReady, useWedding } from "./store";

/** Goes straight to this guest's invitation if they've opened it here before. Shared phones can say so. */
export function InvitationLink() {
  const { mine } = useDevice();
  const state = useWedding();
  const known = findInvitation(state, mine);
  if (useReady() && known.status === "found")
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <Link href={`/ever-after/i/${mine}`} className="btn">Welcome back, {known.invitation.salutation}</Link>
        <button type="button" className="link min-h-11 text-base" onClick={() => setDevice({ mine: "" })}>Not you?</button>
      </div>
    );
  return <Link href="/ever-after/rsvp" className="btn">Open your invitation</Link>;
}
