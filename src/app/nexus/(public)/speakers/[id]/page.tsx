import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { speakers } from "@/nexus/programme";
import { SpeakerPage } from "@/nexus/programme-view";
export const generateStaticParams = () => speakers.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: PageProps<"/nexus/speakers/[id]">): Promise<Metadata> {
  const { id } = await params; const x = speakers.find((s) => s.id === id);
  return x ? { title: x.name, description: x.bio } : { title: "Speaker not found" };
}
async function Found({ params }: PageProps<"/nexus/speakers/[id]">) { const { id } = await params; if (!speakers.some((s) => s.id === id)) notFound(); return <SpeakerPage id={id} />; }
export default function Page(props: PageProps<"/nexus/speakers/[id]">) { return <Suspense fallback={<div className="min-h-[70vh]" />}><Found {...props} /></Suspense>; }
