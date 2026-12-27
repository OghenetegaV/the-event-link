import type { Metadata } from "next";
import { Vendors } from "@/control/vendors";
export const metadata: Metadata = { title: "Vendors" };
export default function Page() { return <Vendors />; }
