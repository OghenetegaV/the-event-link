import type { Metadata } from "next";
import { Programme } from "@/beyond/programme";

export const metadata: Metadata = { title: "Programme" };
export default function Page() { return <Programme />; }
