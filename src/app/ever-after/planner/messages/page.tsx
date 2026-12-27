import type { Metadata } from "next";
import { Messages } from "@/ever-after/planner/messages";

export const metadata: Metadata = { title: "Messages" };
export default function Page() {
  return <Messages />;
}
