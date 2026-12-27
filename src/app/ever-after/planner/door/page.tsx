import type { Metadata } from "next";
import { Door } from "@/ever-after/planner/door";

export const metadata: Metadata = { title: "Door" };
export default function Page() {
  return <Door />;
}
