import type { Invitation, WeddingEvent } from "./model.ts";

/** Event times are stored as Cape Town wall-clock time, so they read the same wherever the guest is. */
const wall = (options: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }); return (local: string) => f.format(new Date(`${local.slice(0, 16)}${local.length > 10 ? "" : "T00:00"}Z`)); };
export const longDay = wall({ weekday: "long", day: "numeric", month: "long" });
export const shortDay = wall({ weekday: "short", day: "numeric", month: "short" });
export const fullDate = wall({ day: "numeric", month: "long", year: "numeric" });
export const clock = (local: string) => local.slice(11, 16);
/** For things that happened at a real moment, shown in Cape Town time so every reader sees the same thing. */
const moment = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Johannesburg" });
export const when = (iso: string) => moment.format(new Date(iso));

const utc = (local: string) => new Date(Date.parse(`${local}:00+02:00`)).toISOString().replace(/[-:]|\.000/g, "");
const escape = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
/** Calendar lines may be at most 75 bytes long, so longer ones continue on the next line. */
const fold = (line: string) => line.match(/.{1,60}/gu)!.join("\r\n ");

/** A calendar file with only the parts this guest is attending. Importing it again updates the same entries. */
export function calendar(events: WeddingEvent[], invitation: Invitation, sequence: number, now: string) {
  const attending = new Set(Object.values(invitation.reply?.guests ?? {}).flatMap((g) => g.going ?? []));
  const stamp = now.replace(/[-:]|\.\d+/g, "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Event Link//The Ever After concept//EN", "METHOD:PUBLISH",
    ...events.filter((e) => attending.has(e.id)).flatMap((e) => [
      "BEGIN:VEVENT", `UID:${invitation.id}-${e.id}@ever-after.example`, `SEQUENCE:${sequence}`, `DTSTAMP:${stamp}`,
      `DTSTART:${utc(e.start)}`, `DTEND:${utc(e.end)}`, `SUMMARY:${escape(`${e.name}: Amara & Daniel`)}`,
      `LOCATION:${escape(`${e.place}, ${e.area}, Cape Town`)}`, `DESCRIPTION:${escape(`${e.note} What to wear: ${e.dress}.`)}`, "END:VEVENT",
    ]),
    "END:VCALENDAR", "",
  ].map((line) => line && fold(line)).join("\r\n");
}

export function download(name: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
