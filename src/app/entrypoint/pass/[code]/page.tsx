import type { Metadata } from "next";
import { Suspense } from "react";
import { sample } from "@/entrypoint/guests";
import { Pass } from "@/entrypoint/pass";
export const metadata: Metadata = { title: "Your pass" };
// The sample guests' passes are ready in advance. Any other guest's pass is drawn when it's opened.
export const generateStaticParams = () => [sample.valid, sample.vip, sample.used, sample.offline, sample.general, sample.cancelled, sample.misspelt, sample.media].map((g) => ({ code: g.code }));
async function Found({ params }: PageProps<"/entrypoint/pass/[code]">) { return <Pass code={(await params).code} />; }
export default function Page(props: PageProps<"/entrypoint/pass/[code]">) { return <Suspense fallback={<div className="min-h-dvh bg-[#0b0d10]" />}><Found {...props} /></Suspense>; }
