import type { Metadata } from "next";
import { Supervisor } from "@/entrypoint/supervisor";
export const metadata: Metadata = { title: "Supervisor" };
export default function Page() { return <Supervisor />; }
