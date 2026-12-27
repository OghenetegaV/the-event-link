import type { HallId, Person, Session } from "./model.ts";

/** One plan of the building, in metres. The 3D model, the flat plan and the directory are all drawn from it. */
export type Level = 0 | 1;
export type Place = { id: string; level: Level; name: string; x: number; y: number; w: number; h: number; kind: "hall" | "space" | "help"; about: string; route: string; hall?: HallId };
export const size = { w: 60, h: 36 };
const p = (id: string, level: Level, name: string, x: number, y: number, w: number, h: number, kind: Place["kind"], about: string, route: string, hall?: HallId): Place => ({ id, level, name, x, y, w, h, kind, about, route, hall });
export const places: Place[] = [
  p("main", 0, "Main Hall", 2, 2, 26, 21, "hall", "900 seats, with wheelchair spaces in rows A and M and a hearing loop throughout.", "Through the entrance and left. Level all the way.", "main"),
  p("expo", 0, "Exhibition", 31, 2, 27, 16, "space", "Ten stands, open 09:00 to 17:00 every day.", "Through the entrance and straight ahead. Level all the way."),
  p("entrance", 0, "Entrance and registration", 22, 26, 16, 8, "help", "Doors open at 08:30. Collect your badge here, and ask for anything.", "From Royal Albert Way, through the glass doors. Level, with automatic doors."),
  p("cafe", 0, "Café", 41, 21, 17, 13, "space", "Coffee all day, lunch from 12:30. Halal, vegan and gluten-free food is on its own counter.", "Through the entrance and right. Level all the way."),
  p("cloak", 0, "Cloakroom", 12, 26, 8, 8, "help", "Free, and happy to look after suitcases on the last day.", "Left of registration."),
  p("aid", 0, "First aid", 2, 26, 8, 8, "help", "Staffed from 08:00 to 18:00. Fridge for medicine.", "Left of registration, past the cloakroom."),
  p("toilets0", 0, "Toilets", 31, 20.5, 4.5, 4, "help", "Accessible toilet and baby changing. A Changing Places room is beside the lift.", "Opposite registration."),
  p("lift0", 0, "Lift", 36, 20.5, 3.5, 4, "help", "Step-free route to the upper floor. Fits a mobility scooter.", "Opposite registration, on the right."),
  p("two", 1, "Hall Two", 2, 2, 22, 16, "hall", "320 seats, with wheelchair spaces at the front and a hearing loop.", "Take the lift up, turn left. Level from the lift.", "two"),
  p("studio", 1, "Studio", 26, 2, 14, 12, "hall", "140 seats on one level, with a hearing loop.", "Take the lift up, straight ahead.", "studio"),
  p("ws1", 1, "Workshop 1", 42, 2, 7.5, 9, "hall", "36 places around tables that change height.", "Take the lift up, turn right, first door.", "ws1"),
  p("ws2", 1, "Workshop 2", 50.5, 2, 7.5, 9, "hall", "36 places around tables that change height.", "Take the lift up, turn right, second door.", "ws2"),
  p("speakers", 1, "Speakers' room", 42, 13, 16, 7, "space", "For speakers and their guests. A quiet corner for last-minute nerves.", "Take the lift up, turn right, past the workshops."),
  p("vip", 1, "Members' lounge", 2, 20, 12, 12, "space", "For VIP guests and sponsors.", "Take the lift up, turn left, past Hall Two."),
  p("quiet", 1, "Quiet and prayer rooms", 16, 20, 10, 9, "help", "Low light, no talking, no screens. Two separate rooms, with a place to wash.", "Take the lift up, turn left."),
  p("press", 1, "Press room", 42, 22, 16, 10, "space", "Desks, wired internet and interview booths for accredited media.", "Take the lift up, turn right, to the end."),
  p("toilets1", 1, "Toilets", 31, 20.5, 4.5, 4, "help", "Accessible toilet and baby changing.", "Beside the lift on the upper floor."),
  p("lift1", 1, "Lift", 36, 20.5, 3.5, 4, "help", "Step-free route to the ground floor.", "In the middle of the upper floor."),
];
export const placeOf = (id: string) => places.find((x) => x.id === id);
const expo = placeOf("expo")!;
/** Stand positions, two rows of five. */
export const stands = Array.from({ length: 10 }, (_, n) => ({ code: `E${String(n + 1).padStart(2, "0")}`, x: expo.x + 2 + (n % 5) * 5, y: expo.y + (n < 5 ? 2.2 : 9.8), w: 3.4, h: 3.6 }));

export const opens = 8 * 60 + 30, closes = 17 * 60 + 15;

/** Two steady random numbers for each person, so their seat doesn't jump about between frames. */
const scatter = (n: number) => { const a = Math.sin(n * 127.1 + 3.7) * 43758.5453, b = Math.sin(n * 269.5 + 9.2) * 28001.8384; return [a - Math.floor(a), b - Math.floor(b)] as const; };
export type Spot = { x: number; y: number; level: Level; theme: Session["theme"] | null; place: string };

/** Where each person would be at this moment, going by the sessions they've saved. Null means not in the building. */
export function whereabouts(everyone: Person[], sessions: Session[], day: number, minute: number): (Spot | null)[] {
  const time = `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
  const on = new Map(sessions.filter((s) => s.day === day && !s.cancelled && s.start <= time && time < s.end).map((s) => [s.id, s]));
  return everyone.map((q, n) => {
    if (q.status !== "confirmed" || !(q.days as number[]).includes(day)) return null;
    const [a, b] = scatter(n + 1);
    // People arrive through the first hour and drift home after the last session.
    if (minute < opens + a * 55 || minute > 16 * 60 + 45 + b * 28) return null;
    const session = q.saved.map((id) => on.get(id)).find(Boolean);
    const lunch = minute >= 12 * 60 + 30 && minute < 13 * 60 + 45;
    const id = session ? session.hall : minute < 9 * 60 + 15 && a > 0.7 ? "entrance" : q.type === "speaker" ? "speakers" : q.type === "media" && b < 0.5 ? "press" : (q.type === "vip" || q.type === "sponsor") && b < 0.45 ? "vip" : b < (lunch ? 0.62 : 0.36) ? "cafe" : "expo";
    const r = placeOf(id)!;
    let x = r.x + 1 + a * (r.w - 2), y = r.y + 1 + b * (r.h - 2);
    if (session) { y = r.y + 3 + Math.round((b * (r.h - 4.4)) / 0.62) * 0.62; x = r.x + 1 + Math.round((a * (r.w - 2)) / 0.5) * 0.5; } // rows of seats, facing a stage
    else { const c = scatter(n * 7 + Math.floor(minute / 45)); x = r.x + 0.8 + c[0] * (r.w - 1.6); y = r.y + 0.8 + c[1] * (r.h - 1.6); }
    return { x, y, level: r.level, theme: session?.theme ?? null, place: id };
  });
}
