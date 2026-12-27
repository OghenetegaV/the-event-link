import type { Metadata } from "next";
import { Suspense } from "react";
import { PassScreen } from "@/ever-after/pass";
import { Opening } from "@/ever-after/opening";
import { samples } from "@/ever-after/seed";

// Personal pages stay out of search results, and don't pass their address on to other sites.
export const metadata: Metadata = { title: "Your entry pass", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const generateStaticParams = () => samples.map(({ code }) => ({ code }));

export default function Page() {
  return (
    <Suspense fallback={<Opening />}>
      <PassScreen />
    </Suspense>
  );
}
