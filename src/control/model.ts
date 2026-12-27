/** Control Room: one record of an event's tasks, suppliers, programme, guests and money. Times are hours since 00:00 on Tuesday 8 February 2028. */

export const event = {
  name: "Dune Festival 2028",
  line: "Three days on the future of work",
  client: "Atlas Event Collective",
  venue: "The Creekside Grounds, Dubai",
  dates: "10 to 12 February 2028",
  days: ["Thursday 10 February", "Friday 11 February", "Saturday 12 February"],
  doors: 57, // Thursday 09:00
  currency: "AED",
};
/** The moment the demo opens on: Tuesday afternoon, two days before doors. */
export const NOW = 14 + 20 / 60;

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const two = (n: number) => String(n).padStart(2, "0");
export const clock = (h: number) => { const m = Math.round((((h % 24) + 24) % 24) * 60); return `${two(Math.floor(m / 60) % 24)}:${two(m % 60)}`; };
export const dayOf = (h: number) => dayNames[(((Math.floor(h / 24) + 1) % 7) + 7) % 7];
const longNames: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
export const dayLong = (h: number) => longNames[dayOf(h)];
export const owns = (name: string) => (name.endsWith("s") ? `${name}'` : `${name}'s`);
export const stamp = (h: number) => `${dayOf(h)} ${clock(h)}`;
export const span = (hours: number) => { const m = Math.round(Math.abs(hours) * 60); return m < 60 ? `${m} min` : m < 48 * 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} days`; };
/** "in 3 h", "2 h late", in the words a busy person reads at a glance. */
export const fromNow = (h: number, now: number) => (h >= now ? `in ${span(h - now)}` : `${span(now - h)} late`);
export const money = (n: number) => `AED ${Math.round(n).toLocaleString("en-GB")}`;

export const zones = {
  stage: { name: "Main stage", the: "the main stage", about: "Keynotes, concerts and the awards" },
  registration: { name: "Registration", the: "registration", about: "Badge collection and the main gate" },
  expo: { name: "Exhibition hall", the: "the exhibition hall", about: "Partner stands and The Forum" },
  vip: { name: "VIP lounge", the: "the VIP lounge", about: "Partners, speakers and The Salon" },
  catering: { name: "Catering", the: "catering", about: "Kitchens, food court and bars" },
  backstage: { name: "Backstage", the: "backstage", about: "Green rooms, production office and control" },
  logistics: { name: "Logistics yard", the: "the logistics yard", about: "Deliveries, power, stores and waste" },
} as const;
export type Zone = keyof typeof zones;
export const zoneIds = Object.keys(zones) as Zone[];

export const rooms = {
  main: { name: "Main stage", the: "the Main stage", zone: "stage", seats: 2400 },
  forum: { name: "The Forum", the: "The Forum", zone: "expo", seats: 600 },
  salon: { name: "The Salon", the: "The Salon", zone: "vip", seats: 120 },
} as const satisfies Record<string, { name: string; the: string; zone: Zone; seats: number }>;
export type Room = keyof typeof rooms;
export const roomIds = Object.keys(rooms) as Room[];

export const depts = ["Operations", "Programme", "Registration", "Logistics", "Technical", "Hospitality", "Finance"] as const;
export type Dept = (typeof depts)[number];

export const people = {
  layla: { name: "Layla Haddad", job: "Event director", dept: "Operations" },
  omar: { name: "Omar Rahman", job: "Operations manager", dept: "Operations" },
  chen: { name: "Chen Wei", job: "Safety officer", dept: "Operations" },
  hana: { name: "Hana Kobayashi", job: "Programme manager", dept: "Programme" },
  priya: { name: "Priya Menon", job: "Registration lead", dept: "Registration" },
  aisha: { name: "Aisha Farouk", job: "Guest services", dept: "Registration" },
  sofia: { name: "Sofia Marchetti", job: "Vendor coordinator", dept: "Logistics" },
  yusuf: { name: "Yusuf Al Amiri", job: "Vendor coordinator", dept: "Logistics" },
  tom: { name: "Tom Becker", job: "Site manager", dept: "Logistics" },
  marcus: { name: "Marcus Lindqvist", job: "Technical producer", dept: "Technical" },
  nadia: { name: "Nadia Petrova", job: "Hospitality lead", dept: "Hospitality" },
  daniel: { name: "Daniel Okafor", job: "Finance lead", dept: "Finance" },
  ravi: { name: "Ravi Shah", job: "Volunteer", dept: "Registration" },
  zara: { name: "Zara Ahmed", job: "Volunteer", dept: "Registration" },
} as const satisfies Record<string, { name: string; job: string; dept: Dept }>;
export type Person = keyof typeof people;
export const personIds = Object.keys(people) as Person[];
export const first = (p: Person) => people[p].name.split(" ")[0];
export const initials = (p: Person) => people[p].name.split(" ").map((w) => w[0]).slice(0, 2).join("");

export const areas = { overview: "Overview", team: "Team and tasks", vendors: "Vendors", programme: "Programme", guests: "Guests", budget: "Budget", map: "Site map", whatif: "What if?" } as const;
export type Area = keyof typeof areas;
export const areaIds = Object.keys(areas) as Area[];
/** edit: can change it. view: can read it. own: sees and changes only what is assigned to them. */
export type Access = "edit" | "view" | "own";

export const roles = {
  director: { name: "Event director", person: "layla", about: "Sees and can change everything.", can: { overview: "edit", team: "edit", vendors: "edit", programme: "edit", guests: "edit", budget: "edit", map: "edit", whatif: "edit" } },
  ops: { name: "Operations manager", person: "omar", about: "Tasks, suppliers, programme and the site. Guest totals only, and no money.", can: { overview: "edit", team: "edit", vendors: "edit", programme: "edit", guests: "view", map: "edit", whatif: "edit" } },
  registration: { name: "Registration lead", person: "priya", about: "Guests and check-in, and the registration team's tasks.", can: { overview: "edit", team: "own", programme: "view", guests: "edit", map: "view" } },
  finance: { name: "Finance lead", person: "daniel", about: "The budget, approvals and supplier agreements.", can: { overview: "edit", team: "own", vendors: "view", budget: "edit" } },
  vendors: { name: "Vendor coordinator", person: "sofia", about: "Only the suppliers and deliveries assigned to her.", can: { overview: "edit", team: "own", vendors: "own", map: "view" } },
  volunteer: { name: "Volunteer", person: "ravi", about: "His own tasks, and the public programme.", can: { overview: "own", team: "own", programme: "view" } },
} as const satisfies Record<string, { name: string; person: Person; about: string; can: Partial<Record<Area, Access>> }>;
export type Role = keyof typeof roles;
export const roleIds = Object.keys(roles) as Role[];
export const access = (role: Role, area: Area): Access | undefined => (roles[role].can as Partial<Record<Area, Access>>)[area];
/** Who sees money: what things cost, what's been spent and what's waiting for approval. */
export const seesMoney = (role: Role) => role === "director" || role === "finance";
/** Who sees named guests and their needs. Everyone else gets totals. */
export const seesGuests = (role: Role) => role === "director" || role === "registration";

export type Status = "todo" | "doing" | "blocked" | "done";
export const statuses: Record<Status, string> = { todo: "To do", doing: "In progress", blocked: "Blocked", done: "Done" };
export type Task = { id: string; title: string; dept: Dept; owner: Person; due: number; hours: number; status: Status; critical?: boolean; zone?: Zone; after?: string[]; note?: string; why?: string; made?: string };
export type Delivery = { id: string; vendor: string; what: string; due: number; zone: Zone; status: "unconfirmed" | "confirmed" | "delivered"; reminded?: number };
export type Vendor = { id: string; name: string; service: string; contact: string; phone: string; coordinator: Person; agreement: "signed" | "waiting"; starts: number; cost: number; setup: string; zone: Zone };
export type Session = { id: string; title: string; kind: "Keynote" | "Panel" | "Workshop" | "Fireside" | "Roundtable" | "Showcase" | "Evening"; day: 0 | 1 | 2; start: number; end: number; room: Room | null; speakers: string[]; expected: number; needs?: string[]; cancelled?: boolean; change?: { was: string; by: Person; at: number; told: boolean } };
export type Speaker = { id: string; name: string; role: string; slides: "received" | "missing"; arrives: number };
export type Category = { id: string; name: string; places: number; taken: number; waitlist: boolean };
export type Device = { id: string; name: string; zone: Zone; state: "ready" | "failed" | "spare" };
export type Expense = { id: string; what: string; vendor?: string; budget: string; amount: number; asked: Person; at: number; state: "waiting" | "approved" | "declined"; note?: string };
export type Line = { id: string; name: string; plan: number; committed: number; spent: number };
export type Log = { at: number; who: string; text: string };
export type State = { version: 1; now: number; tasks: Task[]; deliveries: Delivery[]; vendors: Vendor[]; sessions: Session[]; speakers: Speaker[]; categories: Category[]; devices: Device[]; expenses: Expense[]; lines: Line[]; log: Log[]; later: Record<string, number>; taken: Record<string, Person> };

/** Hours since Tuesday 00:00 for a session's start or end. */
export const sessionAt = (s: Session, minutes = s.start) => 48 + s.day * 24 + minutes / 60;
export const minutes = (m: number) => `${two(Math.floor(m / 60))}:${two(m % 60)}`;
/** "LED wall, 14 m by 6 m" becomes "LED wall", and "4,200 badges and lanyards" becomes "badges and lanyards". */
export const short = (what: string) => { const s = what.replace(/^[\d,]+ /, "").replace(/,.*/, ""); return /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s; };
export const lower = (t: string) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
