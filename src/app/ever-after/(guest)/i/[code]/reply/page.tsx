import type { Metadata } from "next";
import { Suspense } from "react";
import { ReplyScreen } from "@/ever-after/reply-form";
import { Opening } from "@/ever-after/opening";
import { samples } from "@/ever-after/seed";

// Personal pages stay out of search results, and don't pass their address on to other sites.
export const metadata: Metadata = { title: "Your reply", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const generateStaticParams = () => samples.map(({ code }) => ({ code }));

export default function Page() {
  return (
    <Suspense fallback={<Opening />}>
      <ReplyScreen />
    </Suspense>
  );
}
