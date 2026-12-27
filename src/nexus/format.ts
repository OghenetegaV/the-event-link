import { days, halls, venue, type Session, type State } from "./model.ts";

const moment = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
/** London time, so every reader sees the same thing. */
export const when = (iso: string) => moment.format(new Date(iso));

const utc = (day: string, time: string) => new Date(Date.parse(`${day}T${time}:00+01:00`)).toISOString().replace(/[-:]|\.000/g, "");
const escape = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
const fold = (line: string) => line.match(/.{1,60}/gu)!.join("\r\n ");
/** Importing a newer file updates the same entries instead of adding them twice, and cancelled sessions are removed. */
export function calendar(sessions: Session[], state: State, version: number, now: string) {
  const stamp = now.replace(/[-:]|\.\d+/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Event Link//Nexus Summit concept//EN", "METHOD:PUBLISH", "X-WR-CALNAME:Nexus Summit",
    ...sessions.flatMap((s) => ["BEGIN:VEVENT", `UID:${s.id}@nexus-summit.example`, `SEQUENCE:${version}`, `DTSTAMP:${stamp}`, `DTSTART:${utc(days[s.day].date, s.start)}`, `DTEND:${utc(days[s.day].date, s.end)}`, `STATUS:${s.cancelled ? "CANCELLED" : "CONFIRMED"}`, `SUMMARY:${escape(s.title)}`, `LOCATION:${escape(`${halls[s.hall].name}, ${venue.name}, London`)}`, `DESCRIPTION:${escape(`With ${s.speakers.map((id) => state.speakers.find((x) => x.id === id)?.name).join(", ") || "speaker to be confirmed"}. Programme version ${version}.`)}`, "END:VEVENT"]),
    "END:VCALENDAR", ""].map((l) => l && fold(l)).join("\r\n");
}
export function download(name: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
