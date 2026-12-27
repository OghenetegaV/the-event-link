import type { Metadata } from "next";
import { Registrations } from "@/nexus/control";
export const metadata: Metadata = { title: "Registrations" };
export default function Page() { return <Registrations />; }
