import type { Metadata, Viewport } from "next";
import { Archivo, DM_Mono } from "next/font/google";
import { Shell } from "@/beyond/ui";
import "@/beyond/beyond.css";

const sans = Archivo({ variable: "--font-bv", subsets: ["latin"], axes: ["wdth"] });
const mono = DM_Mono({ variable: "--font-bv-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: "Form & Future 2028: an exhibition you can walk through online", template: "%s | Form & Future 2028" },
  description: "Twelve works in six rooms, open online from 4 to 14 May 2028. An independent concept project by The Event Link.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#e9e6df" };

export default function BeyondLayout({ children }: LayoutProps<"/beyond">) {
  return <Shell font={`${sans.variable} ${mono.variable}`}>{children}</Shell>;
}
