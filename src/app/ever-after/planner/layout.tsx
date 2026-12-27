import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/ever-after/shell";
import { PlannerFrame } from "@/ever-after/planner/frame";

export const metadata: Metadata = { title: { default: "Planner's workspace", template: "%s | Planner's workspace" }, robots: { index: false, follow: false } };

export default function PlannerLayout({ children }: LayoutProps<"/ever-after/planner">) {
  return (
    <>
      <main id="main" tabIndex={-1} className="flex-1"><PlannerFrame><Suspense fallback={<p role="status">Opening</p>}>{children}</Suspense></PlannerFrame></main>
      <Footer />
    </>
  );
}
