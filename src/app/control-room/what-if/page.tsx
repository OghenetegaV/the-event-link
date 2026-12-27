import type { Metadata } from "next";
import { WhatIf } from "@/control/whatif";
export const metadata: Metadata = { title: "What if?" };
export default function Page() { return <WhatIf />; }
