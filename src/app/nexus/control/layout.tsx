import type { Metadata } from "next";
import { ControlNav } from "@/nexus/control";
export const metadata: Metadata = { title: { default: "Control panel", template: "%s | Nexus control panel" }, robots: { index: false, follow: false } };
export default function ControlLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex grow flex-col lg:flex-row"><ControlNav /><main id="main" tabIndex={-1} className="min-w-0 grow px-[clamp(1.1rem,3vw,3rem)] py-9 pb-24">{children}</main></div>;
}
