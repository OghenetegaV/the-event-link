import type { Metadata } from "next";
import { MySummit } from "@/nexus/me";
export const metadata: Metadata = { title: "My summit", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default function Page() { return <MySummit />; }
