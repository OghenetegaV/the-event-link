import { NOW, type Category, type Delivery, type Device, type Expense, type Line, type Log, type Session, type Speaker, type State, type Task, type Vendor } from "./model.ts";

/** Everything here is invented for the concept: the festival, the suppliers, the people and the numbers. */
const W = 24, T = 48; // Wednesday and Thursday, in hours

const vendors: Vendor[] = [
  { id: "falcon", name: "Falcon Staging", service: "Main stage, rigging and LED wall", contact: "Imran Qureshi", phone: "+971 4 555 0114", coordinator: "sofia", agreement: "signed", starts: -20, cost: 186000, setup: "Flat ground and clear crane access from Gate 3. Needs 63 amp three-phase power at stage left.", zone: "stage" },
  { id: "sonora", name: "Sonora AV", service: "Sound, lighting and interpreters' booths", contact: "Mira Costa", phone: "+971 4 555 0127", coordinator: "sofia", agreement: "signed", starts: -6, cost: 142000, setup: "Front-of-house position 28 m from the stage. Two interpreters' booths with a view of the stage.", zone: "stage" },
  { id: "printworks", name: "PrintWorks Dubai", service: "Badges, lanyards and signage", contact: "Deepak Rao", phone: "+971 4 555 0139", coordinator: "sofia", agreement: "signed", starts: W + 12, cost: 31500, setup: "Deliver to the registration marquee, not the main gate.", zone: "registration" },
  { id: "linkup", name: "LinkUp Networks", service: "Site Wi-Fi and check-in scanners", contact: "Farah Idris", phone: "+971 4 555 0146", coordinator: "sofia", agreement: "signed", starts: -30, cost: 68000, setup: "Fibre handover in the production office. Scanners charge overnight backstage.", zone: "backstage" },
  { id: "saffron", name: "Saffron & Salt Catering", service: "Food court, VIP dining and crew meals", contact: "Leila Mansour", phone: "+971 4 555 0152", coordinator: "yusuf", agreement: "signed", starts: W + 10, cost: 412000, setup: "Three kitchen units on hard standing with water and drainage. Final numbers 36 hours before service.", zone: "catering" },
  { id: "gulfpower", name: "Gulf Power Hire", service: "Generators and distribution", contact: "Stefan Novak", phone: "+971 4 555 0168", coordinator: "yusuf", agreement: "signed", starts: -40, cost: 97000, setup: "Generator compound fenced, 15 m from any tent. Fuel deliveries before 17:00.", zone: "logistics" },
  { id: "oasis", name: "Oasis Structures", service: "The Forum tent and shade sails", contact: "Rashid Karimi", phone: "+971 4 555 0171", coordinator: "yusuf", agreement: "signed", starts: -44, cost: 228000, setup: "Structure certificate to be handed to the safety officer before anyone is let in.", zone: "expo" },
  { id: "sentinel", name: "Sentinel Crowd Services", service: "Security and stewards", contact: "Grace Mwangi", phone: "+971 4 555 0183", coordinator: "yusuf", agreement: "waiting", starts: W + 19, cost: 212000, setup: "Briefing room for 60 stewards on Wednesday evening. Radios from the production office.", zone: "registration" },
  { id: "majlis", name: "Majlis Furniture Hire", service: "VIP lounge and green room furniture", contact: "Huda Salim", phone: "+971 4 555 0195", coordinator: "yusuf", agreement: "signed", starts: W + 14, cost: 54000, setup: "Ground-floor delivery through the service corridor. Protect the lounge floor.", zone: "vip" },
  { id: "marhaba", name: "Marhaba Shuttles", service: "Shuttle buses from the metro", contact: "Bilal Aziz", phone: "+971 4 555 0206", coordinator: "sofia", agreement: "signed", starts: T + 7.5, cost: 46000, setup: "Drop-off bay at Gate 1, kept clear of deliveries from 07:30 each day.", zone: "registration" },
];

const deliveries: Delivery[] = [
  { id: "d-deck", vendor: "falcon", what: "Stage deck and roof", due: -18, zone: "stage", status: "delivered" },
  { id: "d-led", vendor: "falcon", what: "LED wall, 14 m by 6 m", due: 18, zone: "stage", status: "unconfirmed" },
  { id: "d-pa", vendor: "sonora", what: "Sound system", due: -4, zone: "stage", status: "delivered" },
  { id: "d-lights", vendor: "sonora", what: "Lighting rig", due: W + 8, zone: "stage", status: "confirmed" },
  { id: "d-booths", vendor: "sonora", what: "Interpreters' booths", due: W + 13, zone: "backstage", status: "confirmed" },
  { id: "d-badges", vendor: "printworks", what: "4,200 badges and lanyards", due: W + 12, zone: "registration", status: "unconfirmed" },
  { id: "d-signs", vendor: "printworks", what: "Wayfinding signs", due: 9, zone: "logistics", status: "delivered" },
  { id: "d-scanners", vendor: "linkup", what: "12 check-in scanners", due: -22, zone: "registration", status: "delivered" },
  { id: "d-kitchen", vendor: "saffron", what: "Three kitchen units", due: W + 10, zone: "catering", status: "confirmed" },
  { id: "d-gens", vendor: "gulfpower", what: "Four generators", due: -38, zone: "logistics", status: "delivered" },
  { id: "d-fuel", vendor: "gulfpower", what: "Fuel top-up", due: W + 15, zone: "logistics", status: "confirmed" },
  { id: "d-tent", vendor: "oasis", what: "The Forum tent", due: -42, zone: "expo", status: "delivered" },
  { id: "d-furn", vendor: "majlis", what: "Lounge furniture, 46 pieces", due: W + 14, zone: "vip", status: "confirmed" },
];

const tasks: Task[] = [
  { id: "t-deck", title: "Build the main stage deck and roof", dept: "Logistics", owner: "tom", due: -6, hours: 14, status: "done", zone: "stage", after: ["d-deck"] },
  { id: "t-tent", title: "Put up The Forum tent", dept: "Logistics", owner: "tom", due: -20, hours: 12, status: "done", zone: "expo", after: ["d-tent"] },
  { id: "t-power", title: "Run power to every zone", dept: "Logistics", owner: "tom", due: 10, hours: 9, status: "done", zone: "logistics", after: ["d-gens"] },
  { id: "t-media", title: "Send the media list to the gate", dept: "Registration", owner: "aisha", due: 11, hours: 1, status: "done", zone: "registration" },
  { id: "t-fire", title: "Sign off the fire safety plan", dept: "Operations", owner: "chen", due: 12, hours: 2, status: "doing", critical: true, zone: "logistics", note: "Waiting for the tent's structure certificate before signing.", why: "Wednesday's venue inspection can't go ahead without it, and no exhibitor or guest is allowed on site until the inspection is passed." },
  { id: "t-cert", title: "Collect the structure certificate for The Forum", dept: "Logistics", owner: "tom", due: 17, hours: 1, status: "doing", zone: "expo" },
  { id: "t-inspect", title: "Venue safety inspection", dept: "Operations", owner: "chen", due: W + 10, hours: 2, status: "todo", critical: true, zone: "logistics", after: ["t-fire", "t-cert"] },
  { id: "t-led", title: "Hang the LED wall", dept: "Technical", owner: "marcus", due: W + 6, hours: 8, status: "todo", critical: true, zone: "stage", after: ["d-led", "t-deck"] },
  { id: "t-focus", title: "Focus the stage lighting", dept: "Technical", owner: "marcus", due: W + 16, hours: 5, status: "todo", zone: "stage", after: ["d-lights", "t-led"] },
  { id: "t-sound", title: "Sound check on the main stage", dept: "Technical", owner: "marcus", due: W + 20, hours: 2, status: "todo", zone: "stage", after: ["t-focus"] },
  { id: "t-rehearse", title: "Opening keynote rehearsal", dept: "Programme", owner: "hana", due: T + 7.5, hours: 1.5, status: "todo", critical: true, zone: "stage", after: ["t-sound", "t-slides"] },
  { id: "t-wifi", title: "Walk the site and test the Wi-Fi", dept: "Technical", owner: "marcus", due: W + 11, hours: 2, status: "todo", zone: "backstage" },
  { id: "t-scan", title: "Test all 12 check-in scanners", dept: "Registration", owner: "priya", due: 16, hours: 1, status: "blocked", zone: "registration", after: ["d-scanners"], note: "Scanner 07 drops its connection. Eleven are fine." },
  { id: "t-desks", title: "Set up the registration desks", dept: "Registration", owner: "aisha", due: W + 15, hours: 4, status: "todo", zone: "registration" },
  { id: "t-badges", title: "Sort the badges by surname", dept: "Registration", owner: "aisha", due: W + 18, hours: 5, status: "todo", zone: "registration", after: ["d-badges"] },
  { id: "t-brief", title: "Brief the registration volunteers", dept: "Registration", owner: "priya", due: W + 17, hours: 1, status: "todo", zone: "registration", after: ["t-scan"] },
  { id: "t-shuttle", title: "Email the shuttle timetable to guests", dept: "Registration", owner: "priya", due: W + 10, hours: 1, status: "todo" },
  { id: "t-route", title: "Walk the step-free route and report anything in the way", dept: "Registration", owner: "ravi", due: W + 12, hours: 1, status: "todo", zone: "registration" },
  { id: "t-desk3", title: "Staff registration desk 3, Thursday 08:00 to 13:00", dept: "Registration", owner: "ravi", due: T + 8, hours: 5, status: "todo", zone: "registration", after: ["t-brief"] },
  { id: "t-lanyards", title: "Thread 600 lanyards for the VIP desk", dept: "Registration", owner: "ravi", due: W + 16, hours: 2, status: "todo", zone: "registration", after: ["d-badges"] },
  { id: "t-meet", title: "Meet guests at the metro shuttle stop, Thursday", dept: "Registration", owner: "zara", due: T + 7.5, hours: 4, status: "todo", after: ["t-brief"] },
  { id: "t-numbers", title: "Send final numbers to the caterer", dept: "Hospitality", owner: "nadia", due: 18, hours: 1, status: "todo", critical: true, zone: "catering", why: "The kitchen needs final numbers 36 hours before Thursday's first service. After 18:00 tonight they cook for the number in the contract." },
  { id: "t-diet", title: "Send the dietary and allergy list to the kitchen", dept: "Hospitality", owner: "nadia", due: W + 12, hours: 1, status: "todo", zone: "catering", after: ["t-numbers"] },
  { id: "t-lounge", title: "Dress the VIP lounge", dept: "Hospitality", owner: "nadia", due: W + 19, hours: 4, status: "todo", zone: "vip", after: ["d-furn"] },
  { id: "t-contract", title: "Approve and sign the security contract", dept: "Finance", owner: "daniel", due: 17, hours: 1, status: "todo", critical: true },
  { id: "t-stewards", title: "Brief the stewards and walk their positions", dept: "Operations", owner: "omar", due: W + 20, hours: 2, status: "todo", critical: true, zone: "registration", after: ["t-contract"] },
  { id: "t-room", title: "Find a room for \"Leading through change\"", dept: "Programme", owner: "hana", due: 18, hours: 0.5, status: "todo", zone: "expo" },
  { id: "t-slides", title: "Collect Dr Imani Cole's keynote slides", dept: "Programme", owner: "hana", due: 12, hours: 0.5, status: "doing", critical: true, note: "Two reminders sent. Her office says tonight." },
  { id: "t-publish", title: "Publish the final programme to the app", dept: "Programme", owner: "hana", due: W + 12, hours: 1, status: "todo", after: ["t-room"] },
  { id: "t-show", title: "Write the run of show for day one", dept: "Operations", owner: "omar", due: W + 14, hours: 3, status: "todo", zone: "backstage", after: ["t-publish"] },
  { id: "t-fuel", title: "Fuel the generators and run a load test", dept: "Logistics", owner: "tom", due: W + 17, hours: 2, status: "todo", zone: "logistics", after: ["d-fuel", "t-power"] },
  { id: "t-signs", title: "Put up the wayfinding signs", dept: "Logistics", owner: "tom", due: W + 16, hours: 6, status: "doing", zone: "logistics", after: ["d-signs"] },
  { id: "t-movein", title: "Open the hall for exhibitors to move in", dept: "Logistics", owner: "tom", due: W + 13, hours: 7, status: "todo", zone: "expo", after: ["t-inspect"] },
  { id: "t-medic", title: "Set up the medical point", dept: "Operations", owner: "chen", due: W + 16, hours: 2, status: "todo", zone: "registration" },
  { id: "t-chase", title: "Get a delivery time for the LED wall from Falcon Staging", dept: "Logistics", owner: "sofia", due: 15, hours: 0.5, status: "doing", zone: "stage", note: "Left a message at 11:40. Their driver hasn't been assigned." },
  { id: "t-slot", title: "Book PrintWorks' delivery slot at the registration marquee", dept: "Logistics", owner: "sofia", due: W + 9, hours: 0.5, status: "todo", zone: "registration" },
  { id: "t-bay", title: "Agree the shuttle drop-off bay with the site manager", dept: "Logistics", owner: "sofia", due: W + 14, hours: 1, status: "todo", zone: "registration" },
  { id: "t-pay", title: "Pay Falcon Staging's balance", dept: "Finance", owner: "daniel", due: W + 12, hours: 0.5, status: "todo" },
];

const speakers: Speaker[] = [
  { id: "imani", name: "Dr Imani Cole", role: "Economist and author", slides: "missing", arrives: W + 21 },
  { id: "karim", name: "Karim Nasser", role: "Chief people officer, Levant Air", slides: "received", arrives: W + 16 },
  { id: "elena", name: "Elena Vasquez", role: "Founder, Remote First", slides: "received", arrives: W + 9 },
  { id: "joon", name: "Joon-ho Park", role: "Organisational psychologist", slides: "received", arrives: W + 18 },
  { id: "amira", name: "Amira Saleh", role: "Founder, Tamra Foods", slides: "received", arrives: T + 30 },
  { id: "tobias", name: "Tobias Brandt", role: "Head of operations, Nordwind", slides: "received", arrives: W + 14 },
  { id: "ren", name: "Ren Takeda", role: "Research lead, Kumo Labs", slides: "received", arrives: T + 20 },
];

const sessions: Session[] = [
  { id: "s-open", title: "Opening keynote: The next decade of work", kind: "Keynote", day: 0, start: 600, end: 645, room: "main", speakers: ["imani"], expected: 2300, needs: ["t-rehearse", "t-stewards", "t-inspect"] },
  { id: "s-zones", title: "Building teams across time zones", kind: "Panel", day: 0, start: 675, end: 720, room: "main", speakers: ["karim", "elena"], expected: 1400 },
  { id: "s-change", title: "Leading through change", kind: "Workshop", day: 0, start: 675, end: 735, room: null, speakers: ["joon"], expected: 420 },
  { id: "s-second", title: "A founder's second act", kind: "Fireside", day: 0, start: 840, end: 880, room: "main", speakers: ["elena"], expected: 1100 },
  { id: "s-four", title: "Designing a four-day week", kind: "Workshop", day: 0, start: 840, end: 900, room: "forum", speakers: ["tobias"], expected: 480, needs: ["t-inspect"] },
  { id: "s-leaders", title: "People leaders' roundtable", kind: "Roundtable", day: 0, start: 930, end: 990, room: "salon", speakers: ["karim"], expected: 90, needs: ["t-lounge"] },
  { id: "s-night", title: "Opening night concert", kind: "Evening", day: 0, start: 1170, end: 1260, room: "main", speakers: [], expected: 2200 },
  { id: "s-machines", title: "Keynote: Machines as colleagues", kind: "Keynote", day: 1, start: 600, end: 645, room: "main", speakers: ["ren"], expected: 2100, change: { was: "09:30", by: "hana", at: 9.5, told: false } },
  { id: "s-pay", title: "Pay, fairness and transparency", kind: "Panel", day: 1, start: 675, end: 720, room: "main", speakers: ["karim", "amira"], expected: 1300 },
  { id: "s-coach", title: "Managers as coaches", kind: "Workshop", day: 1, start: 675, end: 735, room: "forum", speakers: ["joon"], expected: 520 },
  { id: "s-tools", title: "Tools we actually use", kind: "Showcase", day: 1, start: 840, end: 900, room: "forum", speakers: ["tobias"], expected: 450 },
  { id: "s-merger", title: "Lessons from a failed merger", kind: "Fireside", day: 1, start: 840, end: 880, room: "main", speakers: ["amira"], expected: 1200 },
  { id: "s-awards", title: "Atlas Awards dinner", kind: "Evening", day: 1, start: 1140, end: 1320, room: "main", speakers: [], expected: 900 },
  { id: "s-hiring", title: "Hiring without CVs", kind: "Workshop", day: 2, start: 600, end: 660, room: "forum", speakers: ["tobias"], expected: 380 },
  { id: "s-monday", title: "Closing keynote: What we do on Monday", kind: "Keynote", day: 2, start: 690, end: 735, room: "main", speakers: ["karim"], expected: 1900 },
  { id: "s-close", title: "Closing party", kind: "Evening", day: 2, start: 1020, end: 1200, room: "main", speakers: [], expected: 1800 },
];

const categories: Category[] = [
  { id: "delegate", name: "Delegates", places: 3200, taken: 3104, waitlist: false },
  { id: "partner", name: "VIPs and partners", places: 300, taken: 262, waitlist: false },
  { id: "exhibitor", name: "Exhibitor staff", places: 420, taken: 388, waitlist: false },
  { id: "speaker", name: "Speakers and their guests", places: 80, taken: 64, waitlist: false },
  { id: "media", name: "Media", places: 120, taken: 71, waitlist: false },
  { id: "crew", name: "Crew and volunteers", places: 280, taken: 265, waitlist: false },
];

const devices: Device[] = Array.from({ length: 13 }, (_, i) => ({ id: `sc-${i + 1}`, name: `Scanner ${String(i + 1).padStart(2, "0")}`, zone: "registration" as const, state: i === 6 ? "failed" as const : i === 12 ? "spare" as const : "ready" as const }));

const lines: Line[] = [
  { id: "venue", name: "Venue and structures", plan: 620000, committed: 588000, spent: 402000 },
  { id: "stage", name: "Staging and AV", plan: 540000, committed: 328000, spent: 197000 },
  { id: "food", name: "Catering", plan: 480000, committed: 412000, spent: 123600 },
  { id: "staff", name: "Staffing and security", plan: 310000, committed: 118000, spent: 64000 },
  { id: "tech", name: "Registration and tech", plan: 150000, committed: 99500, spent: 71000 },
  { id: "travel", name: "Transport", plan: 95000, committed: 46000, spent: 11500 },
  { id: "promo", name: "Marketing", plan: 180000, committed: 171000, spent: 158000 },
  { id: "spare", name: "Contingency", plan: 125000, committed: 0, spent: 0 },
];

const expenses: Expense[] = [
  { id: "e-security", what: "Security and stewards contract", vendor: "sentinel", budget: "staff", amount: 212000, asked: "omar", at: -26, state: "waiting", note: "Quote went up by AED 22,000 when the awards dinner was added." },
  { id: "e-shade", what: "Extra shade sails over the food court", vendor: "oasis", budget: "venue", amount: 38000, asked: "tom", at: -3, state: "waiting", note: "Forecast for Friday is 31°C." },
  { id: "e-badges", what: "400 extra badges and lanyards", vendor: "printworks", budget: "tech", amount: 6400, asked: "priya", at: 10, state: "waiting", note: "Delegate places are nearly gone." },
  { id: "e-falcon", what: "Falcon Staging, balance on delivery", vendor: "falcon", budget: "stage", amount: 93000, asked: "sofia", at: -8, state: "approved" },
];

const log: Log[] = [
  { at: 13.9, who: "Priya Menon", text: "Marked \"Test all 12 check-in scanners\" as blocked: Scanner 07 drops its connection." },
  { at: 12.6, who: "Hana Kobayashi", text: "Sent a second reminder to Dr Imani Cole's office for her slides." },
  { at: 11.2, who: "Aisha Farouk", text: "Finished \"Send the media list to the gate\"." },
  { at: 10.1, who: "Priya Menon", text: "Asked for AED 6,400 for 400 extra badges and lanyards." },
  { at: 9.5, who: "Hana Kobayashi", text: "Moved \"Keynote: Machines as colleagues\" from 09:30 to 10:00 on Friday." },
  { at: 9.1, who: "Tom Becker", text: "Wayfinding signs arrived from PrintWorks Dubai." },
  { at: 8.4, who: "Tom Becker", text: "Finished \"Run power to every zone\"." },
  { at: -3, who: "Tom Becker", text: "Asked for AED 38,000 for extra shade sails over the food court." },
];

/** How many people had registered at the end of each of the last 14 days. The last is today so far. */
export const registered = [3312, 3398, 3467, 3521, 3590, 3664, 3719, 3788, 3861, 3930, 3987, 4052, 4118, 4154];

/** A few named needs. Only the registration lead and the director see these; everyone else sees totals. */
export const needs = {
  totals: [["Step-free access", 38], ["Vegetarian", 612], ["Vegan", 204], ["Gluten-free", 96], ["Nut allergy", 41], ["Sign language interpreter", 6], ["Quiet room", 14]] as [string, number][],
  named: [
    { name: "Farid Rahimi", group: "Delegate", need: "Wheelchair user. Seat reserved at the front of Main stage, left side." },
    { name: "Dr Imani Cole", group: "Speaker", need: "Severe nut allergy. Green room catering briefed." },
    { name: "Mei Tanaka", group: "Delegate", need: "BSL interpreter for both keynotes." },
    { name: "Olu Adebayo", group: "VIP and partner", need: "Assistance dog. Water bowl at the VIP lounge." },
    { name: "Sana Malik", group: "Exhibitor staff", need: "Needs a quiet room between sessions." },
  ],
};

export const seedState = (): State => structuredClone({ version: 1, now: NOW, tasks, deliveries, vendors, sessions, speakers, categories, devices, expenses, lines, log, later: {}, taken: {} });
