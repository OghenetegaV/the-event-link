import type { Metadata } from "next";
import { Visit } from "@/beyond/visit";

export const metadata: Metadata = { title: "My visit" };
export default function Page() { return <Visit />; }
