import type { Metadata } from "next";
import { Partners } from "@/nexus/home";
import { PageTop } from "@/nexus/ui";
export const metadata: Metadata = { title: "Partners", description: "The sponsors and exhibitors at Nexus Summit, and where to find them." };
export default function Page() { return <><PageTop eyebrow="Sponsors and exhibitors" title="Partners"><p>Fifteen companies pay for the lights and the coffee. None of them choose the speakers.</p></PageTop><Partners /></>; }
