import type { Metadata } from "next";
import { SpeakerGrid } from "@/nexus/programme-view";
import { PageTop } from "@/nexus/ui";
export const metadata: Metadata = { title: "Speakers", description: "The auditors, engineers, planners and historians speaking at Nexus Summit." };
export default function Page() { return <><PageTop eyebrow="17 speakers" title="People who&apos;ve had to live with their decisions"><p>Auditors, engineers, planners, nurses and one historian. Nobody here is selling anything.</p></PageTop><div className="page pb-28"><SpeakerGrid /></div></>; }
