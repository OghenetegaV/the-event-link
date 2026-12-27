/** The Ever After: what the wedding is made of. Every person and place to stay here is fictional. */

export type EventId = "drinks" | "ceremony" | "reception" | "brunch";
export type StayId = "arum" | "promenade" | "kloof" | "own" | "help";
export type Role = "planner" | "couple" | "door";
export type Diet = "vegetarian" | "vegan" | "halal" | "kosher" | "gluten-free" | "dairy-free" | "nut allergy" | "child's menu";

export type WeddingEvent = {
  id: EventId;
  name: string;
  /** Local wall-clock time in Cape Town (UTC+2 all year). */
  start: string;
  end: string;
  place: string;
  area: string;
  note: string;
  dress: string;
};

/** A change the planner made after invitations went out. Guests see both the old and new details. */
export type EventChange = { id: EventId; at: string; from: { start: string; place: string }; to: { start: string; place: string }; reason: string };

export type Guest = {
  id: string;
  /** Empty for a companion who hasn't been named yet. */
  name: string;
  child?: boolean;
  companion?: boolean;
  table?: string;
  arrivedAt?: string;
};

export type GuestAnswer = { going: EventId[] | null; name?: string; diet: Diet[]; dietNote: string; access: string };
export type Travel = { stay: StayId | ""; arrives: string; flight: string; shuttle: boolean };
export type Draft = { guests: Record<string, GuestAnswer>; travel: Travel; message: string; song: string };
export type Reply = Draft & { at: string; by: string };

export type Invitation = {
  id: string;
  code: string;
  /** Codes that were replaced, so an old link can explain itself. */
  oldCodes: string[];
  household: string;
  salutation: string;
  group: string;
  email: string;
  phone: string;
  events: EventId[];
  guests: Guest[];
  reply: Reply | null;
  past: Reply[];
  openedAt?: string;
  remindedAt?: string;
  note: string;
};

export type LogEntry = { id: string; at: string; who: string; what: string; invitation?: string };
export type Alert = { id: string; at: string; kind: "declined" | "diet" | "access" | "seat"; invitation: string; what: string; why: string; done?: boolean };
export type Mail = { id: string; at: string; to: string; subject: string; body: string; code?: string };
export type Scheduled = { id: string; date: string; sentAt?: string };

export type State = {
  version: 1;
  events: WeddingEvent[];
  changes: EventChange[];
  invitations: Invitation[];
  log: LogEntry[];
  alerts: Alert[];
  outbox: Mail[];
  scheduled: Scheduled[];
  repliesOpen: boolean;
};

export const couple = { one: "Amara", two: "Daniel", full: "Amara Nwosu and Daniel Reid" };
/** The ceremony, as an exact moment. */
export const weddingDate = "2027-11-06T15:30:00+02:00";
export const replyBy = "2027-08-01";
export const planner = {
  name: "Naledi Mokoena",
  firm: "Mokoena & Vale",
  // Ofcom reserves this number range for fiction, so it can never reach a real person.
  phone: "+44 20 7946 0142",
  email: "naledi@mokoena-vale.example",
};

export const diets: Diet[] = ["vegetarian", "vegan", "halal", "kosher", "gluten-free", "dairy-free", "nut allergy", "child's menu"];

export const stays: { id: StayId; name: string; area: string; about: string; drive: string; rate: string }[] = [
  { id: "arum", name: "Arum House", area: "Constantia", about: "Twelve garden rooms, two of them step-free. The quietest choice, and the closest.", drive: "5 minutes to the wedding", rate: "from R3,200 a night" },
  { id: "promenade", name: "The Promenade Rooms", area: "Sea Point", about: "Sea views and a long flat path for morning walks. Restaurants on the doorstep.", drive: "35 minutes to the wedding", rate: "from R2,400 a night" },
  { id: "kloof", name: "Kloof Street Lodge", area: "Gardens", about: "Simple rooms below the mountain, near cafes and the city's galleries.", drive: "25 minutes to the wedding", rate: "from R1,500 a night" },
];
export const stayName = (id: StayId | "") =>
  stays.find((s) => s.id === id)?.name ?? (id === "own" ? "Making their own plans" : id === "help" ? "Would like some help" : "Not answered");

export const tables = ["Arum", "Protea", "Erica", "Aloe", "Disa", "Watsonia", "Agapanthus", "Nerine", "Freesia", "Gladiolus"].map((name) => ({ id: name.toLowerCase(), name, seats: 8 }));

export const events: WeddingEvent[] = [
  { id: "drinks", name: "Sunset drinks", start: "2027-11-05T18:00", end: "2027-11-05T21:00", place: "The Boat Room", area: "Camps Bay", note: "Come as you are, straight from the airport if you need to.", dress: "Relaxed, with something warm for later" },
  { id: "ceremony", name: "The ceremony", start: "2027-11-06T15:30", end: "2027-11-06T16:30", place: "The lily garden, Lelievlei House", area: "Constantia", note: "Please be seated by 15:15. There's a toast in the garden straight afterwards.", dress: "Garden formal. The ceremony is on grass" },
  { id: "reception", name: "Dinner and dancing", start: "2027-11-06T17:30", end: "2027-11-06T23:30", place: "The marquee, Lelievlei House", area: "Constantia", note: "Dinner is at 18:30. The last shuttles leave at 23:45.", dress: "Garden formal" },
  { id: "brunch", name: "The long goodbye brunch", start: "2027-11-07T10:30", end: "2027-11-07T13:00", place: "The terrace, Arum House", area: "Constantia", note: "Drop in at any time.", dress: "Whatever's left in your suitcase" },
];
