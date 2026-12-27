import type { Metadata } from "next";
import { Reports } from "@/nexus/control";
export const metadata: Metadata = { title: "Reports" };
export default function Page() { return <Reports />; }
