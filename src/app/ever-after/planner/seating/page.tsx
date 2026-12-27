import type { Metadata } from "next";
import { Seating } from "@/ever-after/planner/seating";

export const metadata: Metadata = { title: "Seating" };
export default function Page() {
  return <Seating />;
}
