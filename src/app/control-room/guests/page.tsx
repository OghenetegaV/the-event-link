import type { Metadata } from "next";
import { Guests } from "@/control/guests";
export const metadata: Metadata = { title: "Guests" };
export default function Page() { return <Guests />; }
