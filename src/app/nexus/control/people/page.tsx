import type { Metadata } from "next";
import { PeopleDesk } from "@/nexus/control";
export const metadata: Metadata = { title: "Speakers and partners" };
export default function Page() { return <PeopleDesk />; }
