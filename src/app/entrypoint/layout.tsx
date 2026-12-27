import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import { Shell } from "@/entrypoint/ui";
import "@/entrypoint/entrypoint.css";

const sans = Archivo({ variable: "--font-ep", subsets: ["latin"], axes: ["wdth"] });
const mono = Geist_Mono({ variable: "--font-ep-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "EntryPoint: The Meridian Honours 2027", template: "%s | EntryPoint" },
  description: "Guest check-in and access for The Meridian Honours, Lagos. An independent concept project by The Event Link.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#0b0d10" };

export default function EntryPointLayout({ children }: LayoutProps<"/entrypoint">) {
  return <Shell font={`${sans.variable} ${mono.variable}`}>{children}</Shell>;
}
