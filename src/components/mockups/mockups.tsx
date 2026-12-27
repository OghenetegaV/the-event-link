import type { CSSProperties, ReactNode } from "react";
import summit from "@/assets/photos/summit.jpg";
import { qrPath } from "@/lib/qr";
import { Mark } from "../logo";
import { Photo } from "../photo";

/** Scales a mockup to its container. `width` is how many em wide it was drawn. */
function Mock({ width, children, className = "" }: { width: number; children: ReactNode; className?: string }) {
  return (
    <div className={`mock ${className}`} style={{ "--w": width } as CSSProperties} aria-hidden="true">
      {children}
    </div>
  );
}

export function Qr({ text, className }: { text: string; className?: string }) {
  const { d, size } = qrPath(text);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} fill="#14243a" />
    </svg>
  );
}

const Tick = () => (
  <svg viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="12" fill="#17b8a6" />
    <path d="m7 12.500 3.500 3.500L17 9" fill="none" stroke="#14243a" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const guests = [
  ["Amara Bello", "Speaker", true],
  ["James Whitlock", "Delegate", true],
  ["Priya Nair", "Delegate", true],
  ["Tunde Adeyemi", "Sponsor", false],
  ["Sofia Marsh", "Delegate", true],
  ["Daniel Osei", "Speaker", false],
] as const;

export function DashboardMock() {
  return (
    <Mock width={60}>
      <div className="m-frame m-dash">
        <div className="m-side">
          <Mark />
          {["Overview", "Guests", "Programme", "Check-in", "Reports"].map((i) => <p key={i}>{i}</p>)}
        </div>
        <div className="m-main">
          <b>Harbour Summit</b>
          <div className="m-tiles">
            <div><small>Registered</small><b>480</b></div>
            <div><small>Checked in</small><b>312</b></div>
            <div><small>Still expected</small><b>168</b></div>
          </div>
          <div className="m-split">
            <div>
              <b>Arrivals by hour</b>
              <div className="m-chart">{[30, 62, 100, 74, 41].map((h) => <i key={h} style={{ height: `${h}%` }} />)}</div>
            </div>
            <div>
              <b>Latest guests</b>
              {guests.map(([name, type, here]) => (
                <div key={name} className="m-row">
                  <span>{name} <small>{type}</small></span>
                  <span className={here ? "m-in" : undefined}>{here ? "Arrived" : "Expected"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Mock>
  );
}

export function PhoneMock() {
  return (
    <Mock width={21}>
      <div className="m-phone">
        <Photo src={summit} sizes="200px" eager className="m-shot" />
        <div className="m-head">
          <b>Harbour Summit</b>
          <p>One day for people who lead teams</p>
        </div>
        <div className="m-body">
          <span className="m-btn">View my ticket</span>
          {[["09:00", "Doors open"], ["10:00", "Opening keynote"], ["11:30", "Teams that last"], ["13:00", "Lunch"]].map(([t, s]) => (
            <div key={t} className="m-line"><small>{t}</small><span>{s}</span></div>
          ))}
        </div>
      </div>
    </Mock>
  );
}

export function PollMock() {
  return (
    <Mock width={21}>
      <div className="m-phone">
        <div className="m-head" style={{ "--c": "#0b6f65" } as CSSProperties}>
          <p>Live poll</p>
          <b>What should we discuss next?</b>
        </div>
        <div className="m-body">
          {[["Hiring", 46], ["Remote work", 32], ["Mentoring", 22]].map(([l, v]) => (
            <div key={l} style={{ marginBottom: "1em" }}>
              <div className="m-row" style={{ border: 0 }}><span>{l}</span><b>{v}%</b></div>
              <div style={{ height: ".7em", width: `${v}%`, borderRadius: "1em", background: "#17b8a6" }} />
            </div>
          ))}
          <span className="m-btn">Send my answer</span>
        </div>
      </div>
    </Mock>
  );
}

export function InviteMock() {
  return (
    <Mock width={21}>
      <div className="m-invite">
        <p>Priya, you&apos;re invited to</p>
        <b>Harbour Summit</b>
        <p>Your place is reserved.</p>
        <span>Accept invitation</span>
      </div>
    </Mock>
  );
}

export function CheckInMock() {
  return (
    <Mock width={21}>
      <div className="m-phone">
        <div className="m-head">
          <div className="m-scan"><Qr text="SAMPLE EL-1043" /></div>
        </div>
        <div className="m-body m-ok">
          <Tick />
          <span><b>Priya Nair</b><br /><small>Delegate, checked in</small></span>
        </div>
      </div>
    </Mock>
  );
}

export function RegistrationMock() {
  return (
    <Mock width={52}>
      <div className="m-frame">
        <div className="m-bar"><i /><i /><i /><span>Harbour Summit registration</span></div>
        <div className="m-reg">
          <div>
            <Photo src={summit} sizes="(min-width: 768px) 360px, 45vw" className="m-shot" />
            <b>Join us at Harbour Summit</b>
            <p>Talks, working sessions and time to meet people doing the same job as you.</p>
          </div>
          <div>
            <b>I&apos;m attending as a</b>
            <div className="m-pick"><p>Delegate</p><p>Speaker</p><p>Sponsor</p></div>
            <div className="m-input">Priya Nair</div>
            <div className="m-input">Session: Teams that last</div>
            <span className="m-btn">Complete registration</span>
          </div>
        </div>
      </div>
    </Mock>
  );
}

