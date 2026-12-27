import type { Metadata } from "next";
import { Register } from "@/nexus/register";
import { PageTop } from "@/nexus/ui";
export const metadata: Metadata = { title: "Register", description: "Register for Nexus Summit as an attendee, speaker, sponsor, exhibitor, VIP guest or journalist." };
export default function Page() { return <><PageTop eyebrow="Free to attend" title="Register"><p>Tell us how you&apos;re coming and we&apos;ll only ask what we need. It takes about two minutes.</p></PageTop><Register /></>; }
