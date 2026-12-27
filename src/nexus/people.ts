import { companies, sessions, speakers } from "./programme.ts";
import type { Day, Person, PersonType, Session, ThemeId } from "./model.ts";

/**
 * The sample guest list: a little over 1,200 invented people. It's built the same way every time, so nothing here needs storing.
 * Every address ends in .example, which can't belong to anyone.
 */
const firsts = "Amara Ben Chloe Dario Efua Farid Grace Hiro Imani Jonas Keira Liam Mei Nadia Omar Paola Quinn Rosa Sami Tess Uma Viktor Wanjiru Xavi Yara Zane Aoife Bilal Carmen Dmitri Elif Femi Gita Hugo Ines Jamal Katya Luca Minh Noor Oskar Pia Rafael Sadia Tomas Ulla Vera Wes Yusuf Zofia".split(" ");
const lasts = "Abara Bennett Castillo Dahl Eriksen Farouk Galloway Hassan Ibekwe Jansen Kimura Lowell Mwangi Nakata Ortega Petrov Quaye Rahman Santos Thorne Ueda Vance Weiss Xu Yilmaz Zeller Ashdown Brandt Chowdhury Duarte Ekström Fontaine Greaves Holloway Iyer Joubert Kovac Larkin Mensah Nwankwo".split(" ");
const orgs = ["Alder & Finch", "Brightwater Council", "Cobalt Freight", "Dunmore Bank", "Eastmoor College", "Fielding Labs", "Greywell Housing", "Halden Energy", "Inkwell Press", "Juniper Health", "Kestrel Rail", "Lowland Water", "Marlowe Insurance", "Northmoor University", "Orchard Foods", "Pinder Studio", "Quarry Capital", "Redwing Retail", "Self-employed", "Thistle Software"];
const roles = ["Product manager", "Policy adviser", "Engineer", "Founder", "Researcher", "Operations lead", "Designer", "Investment analyst", "City planner", "Head of people", "Consultant", "Student"];
const countries = ["United Kingdom", "United Kingdom", "United Kingdom", "Nigeria", "Germany", "France", "United States", "India", "Kenya", "Netherlands", "Canada", "Portugal", "Japan", "Brazil", "Denmark"];
const themeIds: ThemeId[] = ["machines", "money", "cities", "work"];

export function repeatable(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
/** No O, I, L, 0 or 1, because people read these out over the phone. */
const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const newCode = (random: () => number) => Array.from({ length: 8 }, () => letters[Math.floor(random() * letters.length)]).join("");
export const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ø/g, "o").toLowerCase();

const slots = (day: Day) => Object.values(Object.groupBy(sessions.filter((s) => s.day === day), (s) => s.start)) as Session[][];
const byDay = { 1: slots(1), 2: slots(2), 3: slots(3) };

function build(): Person[] {
  const random = repeatable(20271012);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  const held: Record<string, number> = {};
  const out: Person[] = [];

  function choose(at: Day[], interests: ThemeId[], keen: number) {
    const saved: string[] = [];
    let busyUntil = "";
    for (const day of at) {
      busyUntil = "";
      for (const slot of byDay[day]) {
        if (random() > keen) continue;
        // With nothing else on, most people have a coffee instead.
        if (slot.length === 1 && slot[0].format !== "Keynote" && random() > (slot[0].hall === "studio" ? 0.17 : 0.36)) continue;
        const open = slot.filter((s) => s.start >= busyUntil && (!s.reserve || (held[s.id] ?? 0) < 36 - (s.id === "ws-first-jobs" ? 4 : s.id === "ws-heat-plan" ? 9 : 0)));
        if (!open.length) continue;
        // The Studio's heat talk is the runaway favourite, which is exactly the problem the organizer has to notice.
        const weight = (s: Session) => (interests.includes(s.theme) ? 3 : 1) * (s.hall === "main" ? 3 : s.reserve ? 0.45 : s.hall === "two" ? 1.4 : s.id === "heat-map" ? 1.5 : 0.42);
        let r = random() * open.reduce((n, s) => n + weight(s), 0);
        const chosen = open.find((s) => (r -= weight(s)) <= 0) ?? open[0];
        saved.push(chosen.id);
        busyUntil = chosen.end;
        if (chosen.reserve) held[chosen.id] = (held[chosen.id] ?? 0) + 1;
      }
    }
    return saved;
  }
  function add(type: PersonType, extra: Partial<Person> = {}) {
    const n = out.length + 1;
    const name = extra.name ?? `${pick(firsts)} ${pick(lasts)}`;
    const span = random();
    const at: Day[] = extra.days ?? (type !== "general" || span < 0.62 ? [1, 2, 3] : span < 0.75 ? [1, 2] : span < 0.87 ? [2, 3] : [pick([1, 2, 3] as Day[])]);
    const first = pick(themeIds), second = pick(themeIds);
    const interests = [...new Set([first, second])];
    const code = newCode(random);
    const date = new Date(Date.UTC(2027, 4, 4) + Math.floor(random() * 138 * 24 * 60) * 60_000).toISOString();
    const saved = extra.saved ?? (type === "media" || type === "exhibitor" ? choose(at, interests, 0.25) : choose(at, interests, 0.74));
    const came = at.filter(() => random() < 0.88);
    out.push({
      id: `p${n}`, code, name, email: `${plain(name).replace(/[^a-z ]/g, "").trim().replace(/ +/g, ".")}.${n}@post.example`,
      org: pick(orgs), role: pick(roles), country: pick(countries), type, status: "confirmed", at: date, days: at, interests, saved,
      open: random() < 0.4, share: random() < 0.55, seen: 0, came, ...extra,
    });
  }

  // The people a visitor can become from the demo guide.
  add("general", { name: "Maya Oduya", code: "MAYA2K7Q", email: "maya.oduya@post.example", org: "Brightwater Council", role: "City planner", country: "United Kingdom", days: [1, 2, 3], interests: ["cities", "work"], open: true, share: true, lookingFor: "People who've put street trees through a planning committee and won.", came: [1, 2, 3],
    saved: ["opening", "heat-map", "grid", "trust", "water", "night-bus", "skills", "flood", "cooling", "explain", "concrete", "care", "sensors", "closing"] });
  for (const s of speakers) add("speaker", { name: s.name, org: s.org, role: s.role, speaker: s.id, days: [1, 2, 3], saved: [] });
  for (const c of companies) {
    const taken = c.id === "northgrid" ? c.places : Math.max(2, Math.round(c.places * 0.7));
    for (let n = 0; n < taken; n++) add(c.kind, { company: c.id, org: c.name });
  }
  for (let n = 0; n < 52; n++) add("vip");
  for (let n = 0; n < 31; n++) add("media", { role: pick(["Reporter", "Producer", "Photographer", "Editor"]), org: pick(["Harbour Radio", "The Ledger Weekly", "Civic Post", "Signal & Wire"]) });
  while (out.filter((p) => p.type === "general").length < 1086) add("general");

  // Requests the organizer still has to decide on.
  const ask = (type: PersonType, name: string, org: string, role: string, reason: string, link: string) => add(type, { name, org, role, reason, link, status: "review", days: [1, 2, 3], saved: [], came: [], at: "2027-09-19T10:12:00.000Z" });
  ask("media", "Imogen Tark", "Civic Post", "Transport reporter", "Covering the night bus session and the grid panel for our weekend edition.", "civicpost.example/imogen-tark");
  ask("media", "Dex Malloy", "Dex Reacts", "Video creator", "I make videos about conferences.", "");
  ask("vip", "Sir Adrian Coyle", "Quarry Capital", "Chair", "Invited by Thandeka Mbeki-Rowe. Would like to join the investor breakfast.", "");
  ask("vip", "Beatriz Fontaine", "City of Porto programme", "Deputy mayor", "Leading a delegation of four. We'd like to compare heat plans with Lisbon.", "");
  return out;
}
export const basePeople: readonly Person[] = build();
