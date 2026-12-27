import type { Metadata } from "next";
import { PartnerPortal } from "@/nexus/portals";
export const metadata: Metadata = { title: "Partner portal", robots: { index: false, follow: false } };
export default function Page() { return <PartnerPortal />; }
