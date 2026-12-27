import type { Metadata } from "next";
import { Activity } from "@/ever-after/planner/activity";

export const metadata: Metadata = { title: "Activity" };
export default function Page() {
  return <Activity />;
}
