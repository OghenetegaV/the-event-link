import type { Metadata } from "next";
import { Desk } from "@/beyond/desk";

export const metadata: Metadata = { title: "Exhibitor desk" };
export default function Page() { return <Desk />; }
