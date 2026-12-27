import type { Metadata } from "next";
import { Suspense } from "react";
import { InvitationScreen } from "@/ever-after/invitation";
import { Opening } from "@/ever-after/opening";
import { samples } from "@/ever-after/seed";

// Personal pages stay out of search results, and don't pass their address on to other sites.
export const metadata: Metadata = { title: "Your invitation", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const generateStaticParams = () => samples.map(({ code }) => ({ code }));

export default function Page() {
  return (
    <Suspense fallback={<Opening />}>
      <script dangerouslySetInnerHTML={{ __html: returning }} />
      <InvitationScreen />
    </Suspense>
  );
}

/** Runs before the first paint, so someone coming back never sees a flash of the sealed envelope. Demo links end in ?envelope, which always shows it. */
const returning = `try{if(location.search!=="?envelope"&&JSON.parse(localStorage.getItem("ever-after-device-v1")).opened.includes(location.pathname.split("/")[3]))document.documentElement.dataset.opened=""}catch{}`;
