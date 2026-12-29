import type { Metadata } from "next";
import { Directory } from "@/beyond/directory";

export const metadata: Metadata = { title: "Exhibits" };
export default function Page() { return <Directory />; }
