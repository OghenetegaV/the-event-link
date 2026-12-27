/** EntryPoint: who may go where, and what the doors record. Times are minutes since doors opened at 18:00. */
export const event = {
  name: "The Meridian Honours",
  year: "2027",
  host: "Meridian Live Productions",
  date: "Saturday 20 November 2027",
  venue: "The Marina Pavilion",
  address: "14 Shoreline Drive, Victoria Island, Lagos",
  doors: "18:00",
  help: "+234 800 555 0142",
} as const;

export type Zone = "main" | "hall" | "vip" | "after";
export const zones: Record<Zone, { name: string; opens: number; room?: number }> = {
  main: { name: "Main entrance", opens: 0 },
  vip: { name: "VIP lounge", opens: 0, room: 160 },
  hall: { name: "Awards hall", opens: 90 },
  after: { name: "After-party", opens: 240, room: 600 },
};
export const zoneIds = Object.keys(zones) as Zone[];

export type Category = "vip" | "nominee" | "sponsor" | "media" | "guest";
export const categories: Record<Category, { name: string; zones: Zone[] }> = {
  vip: { name: "VIP", zones: ["main", "vip", "hall", "after"] },
  nominee: { name: "Nominee", zones: ["main", "hall", "after"] },
  sponsor: { name: "Sponsor", zones: ["main", "vip", "hall", "after"] },
  media: { name: "Media", zones: ["main", "hall"] },
  guest: { name: "Guest", zones: ["main", "hall"] },
};
export const categoryIds = Object.keys(categories) as Category[];

export type DoorId = "main-a" | "main-b" | "main-c" | "vip-1" | "hall-1" | "after-1";
export const doors: Record<DoorId, { name: string; zone: Zone }> = {
  "main-a": { name: "Main entrance, door A", zone: "main" },
  "main-b": { name: "Main entrance, door B", zone: "main" },
  "main-c": { name: "Main entrance, door C", zone: "main" },
  "vip-1": { name: "VIP lounge", zone: "vip" },
  "hall-1": { name: "Awards hall", zone: "hall" },
  "after-1": { name: "After-party", zone: "after" },
};
export const doorIds = Object.keys(doors) as DoorId[];

export type Guest = {
  id: string; code: string; name: string; company: string; category: Category; email: string; phone: string;
  table?: string; note?: string; extra?: Zone[];
  /** The organizer cancelled this pass before the night. */
  cancelled?: string;
  /** The evening this guest has in store, unless a visitor to the demo changes it. */
  plan?: { at: number; door: DoorId; hall?: number; vip?: number };
};
export type How = "scan" | "typed" | "search" | "walk-in" | "supervisor";
export type Entry = { id: string; guest: string; zone: Zone; door: DoorId; at: number; by: string; how: How; offline?: boolean; clash?: string; reason?: string };
export type Outcome = "once" | "two" | "block" | "approve" | "decline" | "noted";
export type Review = {
  id: string; kind: "repeat" | "conflict" | "walk-in" | "help"; door: DoorId; at: number; guest?: string; detail: string; entries?: string[];
  person?: { name: string; company: string; host: string; phone: string };
  done?: { outcome: Outcome; by: string; at: number; note: string };
};
export type Audit = { at: number; who: string; what: string };
export type State = {
  version: 1; clock: number;
  entries: Entry[];
  /** Scans a door made with no connection, still waiting on that device. */
  queues: Partial<Record<DoorId, Entry[]>>;
  /** When each door this visitor took offline lost its connection. */
  cuts: Partial<Record<DoorId, number>>;
  undone: Record<string, { at: number; by: string; reason: string }>;
  blocked: Record<string, { at: number; reason: string }>;
  added: Guest[];
  reviews: Review[];
  decided: Record<string, NonNullable<Review["done"]>>;
  audit: Audit[];
};

export type Verdict =
  | { kind: "admit"; guest: Guest; entry: Entry; offline: boolean }
  | { kind: "repeat"; guest: Guest; first: Entry; again: boolean }
  | { kind: "denied"; guest: Guest; zone: Zone }
  | { kind: "closed"; guest: Guest; zone: Zone }
  | { kind: "cancelled"; guest: Guest; reason: string }
  | { kind: "invalid"; why: "unreadable" | "forged" | "unknown"; text: string };

export const clockText = (m: number) => { const t = 18 * 60 + Math.floor(m); return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
export const may = (g: Guest, zone: Zone) => categories[g.category].zones.includes(zone) || !!g.extra?.includes(zone);
