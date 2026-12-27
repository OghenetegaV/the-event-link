import type { Metadata, Viewport } from "next";
import { Albert_Sans, Bodoni_Moda, La_Belle_Aurore } from "next/font/google";
import { Shell } from "@/ever-after/shell";
import "@/ever-after/ever-after.css";

const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"] });
const albert = Albert_Sans({ variable: "--font-albert", subsets: ["latin"] });
const hand = La_Belle_Aurore({ variable: "--font-hand", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: "Amara & Daniel, 6 November 2027", template: "%s | Amara & Daniel" },
  description: "The Ever After: a wedding website, invitation and guest list for a fictional couple. An independent concept project by The Event Link.",
};
export const viewport: Viewport = { themeColor: "#1f3d36" };

export default function EverAfterLayout({ children }: LayoutProps<"/ever-after">) {
  return <Shell fonts={`${bodoni.variable} ${albert.variable} ${hand.variable}`}>{children}</Shell>;
}
