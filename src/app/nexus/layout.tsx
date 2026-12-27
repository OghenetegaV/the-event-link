import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Shell } from "@/nexus/shell";
import "@/nexus/nexus.css";

const sans = Geist({ variable: "--font-nx", subsets: ["latin"] });
const code = Geist_Mono({ variable: "--font-code", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Nexus Summit, London, 12 to 14 October 2027", template: "%s | Nexus Summit" },
  description: "Three days in London on the decisions technology is making, and the people who live with them. 12 to 14 October 2027, Albion Dock Halls. An independent concept project by The Event Link.",
};
export const viewport: Viewport = { themeColor: "#0a110f" };

export default function NexusLayout({ children }: LayoutProps<"/nexus">) {
  return <Shell font={`${sans.variable} ${code.variable}`}>{children}</Shell>;
}
