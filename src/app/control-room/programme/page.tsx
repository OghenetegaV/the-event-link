import type { Metadata } from "next";
import { Programme } from "@/control/programme";
export const metadata: Metadata = { title: "Programme" };
export default function Page() { return <Programme />; }
