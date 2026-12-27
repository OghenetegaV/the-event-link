import type { Metadata } from "next";
import { Team } from "@/control/team";
export const metadata: Metadata = { title: "Team and tasks" };
export default function Page() { return <Team />; }
