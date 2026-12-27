import type { Metadata } from "next";
import { ProgrammeDesk } from "@/nexus/control";
export const metadata: Metadata = { title: "Programme" };
export default function Page() { return <ProgrammeDesk />; }
