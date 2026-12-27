import type { Metadata } from "next";
import { Live } from "@/entrypoint/live";
export const metadata: Metadata = { title: "Operations" };
export default function Page() { return <Live />; }
