import type { Metadata } from "next";
import { Station } from "@/entrypoint/station";
export const metadata: Metadata = { title: "Door" };
export default function Door() { return <Station />; }
