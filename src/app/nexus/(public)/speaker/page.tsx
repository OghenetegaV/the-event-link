import type { Metadata } from "next";
import { SpeakerPortal } from "@/nexus/portals";
export const metadata: Metadata = { title: "Speaker portal", robots: { index: false, follow: false } };
export default function Page() { return <SpeakerPortal />; }
