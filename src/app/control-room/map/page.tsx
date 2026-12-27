import type { Metadata } from "next";
import { SiteMap } from "@/control/map";
export const metadata: Metadata = { title: "Site map" };
export default function Page() { return <SiteMap />; }
