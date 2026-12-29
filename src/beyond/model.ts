/** Beyond the Venue: an exhibition that only exists online. Times are kept in UTC and shown in each visitor's own time zone. */
export const show = {
  name: "Form & Future 2028", host: "Form & Future Studio", line: "Objects, materials and ideas for what comes next",
  dates: "4 to 14 May 2028", where: "Online, everywhere", opens: Date.UTC(2028, 4, 4, 9), closes: Date.UTC(2028, 4, 14, 21),
  email: "hello@formandfuture.example", count: { exhibits: 12, countries: 11 },
};
/** The concept always opens on the exhibition's third afternoon. */
export const NOW = Date.UTC(2028, 4, 6, 14, 40);

export const spaces = {
  gallery: { name: "Innovation gallery", short: "Gallery", colour: "#2b44ff", ink: "#ffffff", about: "New materials and research, shown before they reach a factory." },
  showcase: { name: "Product showcase", short: "Showcase", colour: "#ff4b1f", ink: "#0e0e0e", about: "Finished objects you can order from the people who make them." },
  installations: { name: "Creative installations", short: "Installations", colour: "#cfe82e", ink: "#0e0e0e", about: "Four works made for this exhibition, to be walked around." },
  theatre: { name: "Speaker theatre", short: "Theatre", colour: "#6d45f5", ink: "#ffffff", about: "Talks, studio visits and films, live and to watch again." },
  pavilion: { name: "Sponsor pavilion", short: "Pavilion", colour: "#bfa57c", ink: "#0e0e0e", about: "The partners who make a free exhibition possible." },
  lounge: { name: "Networking lounge", short: "Lounge", colour: "#ff8fb5", ink: "#0e0e0e", about: "Small tables, one subject each. Pull up a chair." },
} as const;
export type Space = keyof typeof spaces;
export const spaceIds = Object.keys(spaces) as Space[];

export type Finish = { name: string; colour: string };
export type Exhibitor = { id: string; name: string; city: string; country: string; tagline: string; about: string; site: string; email: string; founded: number };
export type Exhibit = {
  id: string; space: Space; exhibitor: string; title: string; kind: string; summary: string; story: string[]; facts: [string, string][];
  /** Colours the visitor can try on the object. The first is how it's shown. */
  finishes?: Finish[]; switch?: string; year: number; tags: string[]; views: number; saves: number;
};
export type Partner = { id: string; name: string; role: string; about: string; site: string; colour: string };
export type Speaker = { id: string; name: string; job: string };
export type Session = { id: string; title: string; kind: "Talk" | "Film" | "Studio visit" | "Conversation"; start: number; minutes: number; speakers: string[]; about: string; film?: string; exhibit?: string };
export type Table = { id: string; topic: string; host: string; start: number; minutes: number; seats: number; taken: number };
export type Poll = { id: string; session: string; question: string; options: string[]; votes: number[] };

export type Enquiry = { id: string; exhibit: string; name: string; email: string; message: string; at: number; reply?: { text: string; at: number } };
export type Profile = { name: string; email: string };
export type Model = { name: string; size: number; at: number; state: "in review" };
export type Edits = { tagline?: string; about?: string; site?: string; email?: string; summary?: Record<string, string>; model?: Record<string, Model> };
export type State = {
  version: 1; saved: string[]; sessions: string[]; seen: string[]; enquiries: Enquiry[]; profile: Profile | null;
  card: { role: string; topic: string } | null; seats: string[]; votes: Record<string, number>; questions: { session: string; text: string; at: number }[];
  feedback: { rating: number; text: string } | null; edits: Edits;
};
/** The one exhibitor whose private side can be opened in the concept. */
export const DEMO_EXHIBITOR = "nord";

const fold = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export { fold };
export const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; } };
const part = (ms: number, o: Intl.DateTimeFormatOptions, tz?: string) => new Intl.DateTimeFormat("en-GB", { timeZone: tz ?? zone(), ...o }).format(ms);
/** "Sat 6 May" in the reader's own time zone. */
export const day = (ms: number, tz?: string) => part(ms, { weekday: "short", day: "numeric", month: "short" }, tz).replace(",", "");
export const clock = (ms: number, tz?: string) => part(ms, { hour: "2-digit", minute: "2-digit", hour12: false }, tz);
export const zoneName = (tz?: string) => (tz ?? zone()).split("/").pop()!.replace(/_/g, " ");
export const span = (start: number, minutes: number, tz?: string) => `${clock(start, tz)} to ${clock(start + minutes * 60000, tz)}`;
export const count = (n: number) => n.toLocaleString("en-GB");
export const ago = (ms: number, now = NOW) => { const m = Math.max(0, Math.round((now - ms) / 60000)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
