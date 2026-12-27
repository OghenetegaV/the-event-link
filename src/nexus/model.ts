/** Everything the summit keeps track of. Times are London wall-clock time, so they read the same wherever you are. */
export type Day = 1 | 2 | 3;
export type ThemeId = "machines" | "money" | "cities" | "work";
export type HallId = "main" | "two" | "studio" | "ws1" | "ws2";
export type Format = "Keynote" | "Talk" | "Panel" | "Workshop";

export const days: Record<Day, { date: string; short: string; long: string }> = {
  1: { date: "2027-10-12", short: "Tue 12", long: "Tuesday 12 October" },
  2: { date: "2027-10-13", short: "Wed 13", long: "Wednesday 13 October" },
  3: { date: "2027-10-14", short: "Thu 14", long: "Thursday 14 October" },
};
export const dayIds: Day[] = [1, 2, 3];
export const themes: Record<ThemeId, { name: string; colour: string; about: string }> = {
  machines: { name: "Machines that decide", colour: "#ffd34e", about: "What happens when software stops suggesting and starts choosing, and who answers for it." },
  money: { name: "Money in motion", colour: "#ff9db0", about: "Payments, credit and trade for the people the old systems were never built for." },
  cities: { name: "Cities under pressure", colour: "#7fe0a3", about: "Heat, water, power and transport, in places that can't stop to be rebuilt." },
  work: { name: "Work, rewritten", colour: "#96b9ff", about: "New jobs, old skills, and companies learning to change without breaking people." },
};
export const halls: Record<HallId, { name: string; seats: number; level: string }> = {
  main: { name: "Main Hall", seats: 900, level: "Ground floor" },
  two: { name: "Hall Two", seats: 320, level: "Upper floor" },
  studio: { name: "Studio", seats: 140, level: "Upper floor" },
  ws1: { name: "Workshop 1", seats: 36, level: "Upper floor" },
  ws2: { name: "Workshop 2", seats: 36, level: "Upper floor" },
};

export type Session = {
  id: string; title: string; about: string; theme: ThemeId; format: Format;
  day: Day; start: string; end: string; hall: HallId; speakers: string[];
  /** Workshops have a fixed number of places, held by name. */
  reserve?: boolean;
  cancelled?: boolean;
  /** Set by door staff when nobody else can fit. */
  full?: boolean;
};
export type Slot = Pick<Session, "day" | "start" | "end" | "hall" | "speakers"> & { cancelled?: boolean };
export type Change = { id: string; at: string; by: string; session: string; reason: string; before: Slot; after: Slot; told: number };

export type Task = "bio" | "headshot" | "slides" | "needs";
export type Speaker = {
  id: string; name: string; role: string; org: string; theme: ThemeId; bio: string; code: string;
  done: Task[]; photo?: string; slidesName?: string; needs?: string;
  arrives: string; stay: string;
  notes: { at: string; from: string; text: string }[];
};

export type Company = {
  id: string; name: string; kind: "sponsor" | "exhibitor"; tier?: "Lead" | "Major" | "Supporting"; stand?: string;
  logo?: string; brochure?: string;
  line: string; about: string; code: string; places: number; theme: ThemeId; setup?: string;
  leads: { person: string; at: string; note: string }[];
};

export type PersonType = "general" | "vip" | "speaker" | "sponsor" | "exhibitor" | "media";
export type Status = "confirmed" | "review" | "waiting" | "declined" | "cancelled";
export const statusNames: Record<Status, string> = { confirmed: "Confirmed", review: "Waiting for approval", waiting: "On the waiting list", declined: "Not approved", cancelled: "Cancelled" };

/** How each kind of guest gets in. Organizers can change the number of places and the rule. */
export type Rule = "open" | "code" | "approval";
export const types: Record<PersonType, { name: string; plural: string; who: string; how: string; rule: Rule; places: number }> = {
  general: { name: "Attendee", plural: "Attendees", who: "You're coming to listen, learn and meet people.", how: "Confirmed straight away while there are places", rule: "open", places: 1100 },
  vip: { name: "VIP guest", plural: "VIP guests", who: "You've been invited, or you'd like to ask.", how: "Straight in with an invitation code, or reviewed by a person", rule: "approval", places: 80 },
  speaker: { name: "Speaker", plural: "Speakers", who: "You're on the programme.", how: "Needs the code from your speaker letter", rule: "code", places: 30 },
  sponsor: { name: "Sponsor guest", plural: "Sponsor guests", who: "Your company is supporting the summit.", how: "Uses one of your company's places", rule: "code", places: 120 },
  exhibitor: { name: "Exhibitor", plural: "Exhibitors", who: "You're working on a stand.", how: "Uses one of your stand's team places", rule: "code", places: 120 },
  media: { name: "Media", plural: "Media", who: "You're reporting on the summit.", how: "We check your outlet and recent work first", rule: "approval", places: 50 },
};
export const typeIds = Object.keys(types) as PersonType[];

export type Person = {
  id: string; code: string; name: string; email: string; org: string; role: string; country: string;
  type: PersonType; status: Status; at: string; days: Day[]; interests: ThemeId[]; saved: string[];
  company?: string; speaker?: string;
  /** Media and VIP requests carry what the organizer needs to decide. */
  reason?: string; link?: string; decision?: string;
  access?: string;
  /** Nobody can find them, and no exhibitor can keep their details, unless they say so. */
  open: boolean; share: boolean; lookingFor?: string;
  /** How many programme changes they have already read. */
  seen: number;
  /** The programme version in the last calendar file they took away. */
  taken?: number;
  /** Days they were scanned in. */
  came: Day[];
  rated?: Record<string, number>; comment?: string;
  /** People they've introduced themselves to. */
  greeted?: string[];
};

export type Message = { id: string; at: string; to: string; subject: string; body: string; href?: string };
export type Notice = { id: string; at: string; title: string; text: string; urgent?: boolean };
export type Entry = { id: string; at: string; who: string; what: string };

export type State = {
  version: 1;
  sessions: Session[]; speakers: Speaker[]; companies: Company[];
  /** Only people who differ from the sample list, plus anyone new. */
  people: Record<string, Person>;
  places: Record<PersonType, number>; rules: Record<PersonType, Rule>; open: boolean;
  changes: Change[]; waits: Record<string, string[]>;
  notices: Notice[]; outbox: Message[]; log: Entry[];
};
export type Context = { now: string; who: string };

export const venue = { name: "Albion Dock Halls", area: "Royal Docks, London E16" };
export const help = { name: "Summit help desk", phone: "+44 20 7946 0388", email: "help@nexus-summit.example" }; // Ofcom keeps this range for fiction
export const certificateDays = 2;
