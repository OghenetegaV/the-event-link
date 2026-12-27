import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { sessions } from "@/nexus/programme";
import { SessionPage } from "@/nexus/programme-view";
export const generateStaticParams = () => sessions.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: PageProps<"/nexus/programme/[id]">): Promise<Metadata> {
  const { id } = await params; const x = sessions.find((s) => s.id === id);
  return x ? { title: x.title, description: x.about } : { title: "Session not found" };
}
async function Found({ params }: PageProps<"/nexus/programme/[id]">) { const { id } = await params; if (!sessions.some((s) => s.id === id)) notFound(); return <SessionPage id={id} />; }
export default function Page(props: PageProps<"/nexus/programme/[id]">) { return <Suspense fallback={<div className="min-h-[70vh]" />}><Found {...props} /></Suspense>; }
