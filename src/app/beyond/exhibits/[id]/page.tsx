import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { exhibits } from "@/beyond/data";
import { ExhibitPage } from "@/beyond/exhibit";

export const generateStaticParams = () => exhibits.map((x) => ({ id: x.id }));
export async function generateMetadata({ params }: PageProps<"/beyond/exhibits/[id]">): Promise<Metadata> {
  const { id } = await params, x = exhibits.find((e) => e.id === id);
  return x ? { title: x.title, description: x.summary } : { title: "Exhibit not found" };
}
async function Found({ params }: PageProps<"/beyond/exhibits/[id]">) { const { id } = await params; if (!exhibits.some((x) => x.id === id)) notFound(); return <ExhibitPage id={id} />; }
export default function Page(props: PageProps<"/beyond/exhibits/[id]">) { return <Suspense fallback={<div className="min-h-[80vh]" />}><Found {...props} /></Suspense>; }
