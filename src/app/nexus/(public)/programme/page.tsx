import type { Metadata } from "next";
import { LatestChanges } from "@/nexus/home";
import { Programme } from "@/nexus/programme-view";
import { PageTop } from "@/nexus/ui";
export const metadata: Metadata = { title: "Programme", description: "Every session at Nexus Summit over three days, by time or by room." };
export default function Page() { return <><PageTop eyebrow="12–14 October 2027" title="Programme"><p>36 sessions over three days. Save the ones you want, and they&apos;ll follow you if anything moves.</p></PageTop><Programme /><LatestChanges /></>; }
