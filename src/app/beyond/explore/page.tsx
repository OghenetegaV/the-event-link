import type { Metadata } from "next";
import { Explore } from "@/beyond/explore";

export const metadata: Metadata = { title: "Explore the exhibition" };
export default function Page() { return <Explore />; }
