import type { Metadata } from "next";
import { MessagesDesk } from "@/nexus/control";
export const metadata: Metadata = { title: "Messages" };
export default function Page() { return <MessagesDesk />; }
