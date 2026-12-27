import type { CSSProperties } from "react";
import { CheckInMock, DashboardMock, InviteMock, PhoneMock } from "./mockups/mockups";

const at = (style: CSSProperties, delay: number) => ({ ...style, "--delay": `${delay}s` }) as CSSProperties;

/** Four screens from one sample event: the invitation, the event page, check-in and the dashboard. */
export function HeroVisual() {
  return (
    <div
      role="img"
      aria-label="Sample event screens: an organizer dashboard, a mobile event page, an invitation and a QR check-in screen, all for the same conference"
      className="relative mx-auto aspect-[1/0.830] w-full max-w-2xl"
    >
      <div className="rise absolute" style={at({ top: 0, right: 0, width: "94%" }, 0.1)}><DashboardMock /></div>
      <div className="rise absolute" style={at({ bottom: 0, left: 0, width: "30%" }, 0.3)}><PhoneMock /></div>
      <div className="rise absolute" style={at({ bottom: "9%", left: "33.500%", width: "33%" }, 0.45)}><InviteMock /></div>
      <div className="rise absolute" style={at({ bottom: "5%", right: "3%", width: "27%" }, 0.6)}><CheckInMock /></div>
    </div>
  );
}
