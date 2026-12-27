import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";
import { Shell } from "@/control/ui";
import "@/control/control.css";

const sans = Instrument_Sans({ variable: "--font-cr", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-cr-serif", subsets: ["latin"], weight: "400" });
const mono = IBM_Plex_Mono({ variable: "--font-cr-mono", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: { default: "Control Room: Dune Festival 2028", template: "%s | Control Room" },
  description: "Event operations for Dune Festival 2028, Dubai. An independent concept project by The Event Link.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#131518" };

export default function ControlRoomLayout({ children }: LayoutProps<"/control-room">) {
  return <Shell font={`${sans.variable} ${serif.variable} ${mono.variable}`}>{children}</Shell>;
}
