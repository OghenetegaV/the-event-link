import { newCode } from "./logic.ts";
import { events, type Diet, type EventId, type Guest, type GuestAnswer, type Invitation, type LogEntry, type Reply, type StayId, type State } from "./model.ts";

/** Sample guest list. Everyone here is invented, and every address ends in .example so it can't be a real one. */

const ALL: EventId[] = ["drinks", "ceremony", "reception", "brunch"];
const DAY: EventId[] = ["ceremony", "reception"];
const CEREMONY: EventId[] = ["ceremony"];

type Row = {
  names: string; // "+" marks an unnamed companion, "*" marks a child
  group: string;
  events?: EventId[];
  as?: string;
  /** Who's coming: "all", "none", or the first names of those who are. Left out when they haven't replied. */
  reply?: string;
  only?: EventId[];
  day?: string;
  diet?: Record<string, [Diet[], string?]>;
  access?: Record<string, string>;
  stay?: StayId;
  shuttle?: boolean;
  tables?: string;
  with?: string;
  message?: string;
  song?: string;
  note?: string;
  code?: string;
  opened?: boolean;
};

const rows: Row[] = [
  // The four sample invitations anyone can open from the demo guide.
  { names: "Folake Adeyemi", group: "Amara's friends", code: "FKM7Q4XW9D" },
  { names: "Thomas Hale, +", group: "Daniel's friends", code: "THR2V8NCPK" },
  { names: "Chidi Okafor, Ngozi Okafor, Zara Okafor*, Kene Okafor*", as: "The Okafor family", group: "Amara's family", code: "KFR6W3HJTX" },
  { names: "Margaret Ellis", group: "Neighbours and colleagues", events: CEREMONY, code: "MGE9P5DBYA", note: "Amara's first music teacher. Invited to the ceremony and the garden toast." },
  { names: "Priya Raman, Marcus Webb", group: "Amara's friends", code: "PRM4T7ZGSN", reply: "all", day: "2026-12-09", diet: { Priya: [["vegetarian"]] }, stay: "promenade", shuttle: true, tables: "disa", message: "We booked the flights before we'd finished reading the invitation.", song: "September, Earth, Wind & Fire" },

  { names: "Ifeoma Nwosu, Emeka Nwosu", as: "Mum and Dad Nwosu", group: "Amara's family", reply: "all", day: "2026-12-03", stay: "arum", tables: "arum", access: { Emeka: "Uses a walking stick. Would like a seat at the end of a row." } },
  { names: "Fiona Reid, Alasdair Reid", as: "Mum and Dad Reid", group: "Daniel's family", reply: "all", day: "2026-12-03", stay: "arum", tables: "arum", diet: { Alasdair: [["gluten-free"], "Coeliac, so no shared fryers please"] } },
  { names: "Obinna Nwosu, Hannah Nwosu", group: "Amara's family", reply: "all", day: "2026-12-04", stay: "arum", tables: "arum" },
  { names: "Isla Reid, +", group: "Daniel's family", reply: "all", with: "Ruaridh Bell", day: "2026-12-05", stay: "arum", tables: "arum" },
  { names: "Grandma Ada Nwosu", group: "Amara's family", reply: "all", only: DAY, day: "2026-12-08", stay: "arum", tables: "protea", access: { Grandma: "Wheelchair user. Needs a step-free route to the garden and a space at the front." }, diet: { Grandma: [[], "Soft foods if possible"] }, note: "Reply taken over the phone." },
  { names: "Uche Nwosu, Adaeze Nwosu, Somto Nwosu*", as: "The Nwosu family, Enugu", group: "Amara's family", reply: "all", day: "2026-12-10", stay: "arum", tables: "protea", diet: { Somto: [["child's menu", "nut allergy"]] } },
  { names: "Chiamaka Eze, Tobe Eze", group: "Amara's family", reply: "all", day: "2026-12-11", stay: "arum", tables: "protea" },
  { names: "Kelechi Nwosu", group: "Amara's family", reply: "all", day: "2026-12-12", stay: "kloof", shuttle: true, tables: "protea" },
  { names: "Morag Reid", group: "Daniel's family", reply: "all", day: "2026-12-06", stay: "arum", tables: "erica", diet: { Morag: [["vegetarian"]] } },
  { names: "Callum Reid, Aileen Reid, Finlay Reid*, Skye Reid*", as: "The Reid family, Oban", group: "Daniel's family", reply: "all", day: "2026-12-13", stay: "arum", tables: "erica", diet: { Finlay: [["child's menu"]], Skye: [["child's menu"]] }, message: "Finlay would like to know if there'll be penguins." },
  { names: "Hamish Campbell, Rhona Campbell", group: "Daniel's family", reply: "all", only: DAY, day: "2026-12-14", stay: "promenade", tables: "erica" },
  { names: "Euan Reid", group: "Daniel's family", reply: "none", day: "2026-12-15", message: "Heartbroken to miss it. My ship is at sea until December." },
  { names: "Zainab Bello, Yusuf Bello", group: "Amara's friends", reply: "all", day: "2026-12-07", stay: "promenade", shuttle: true, tables: "aloe", diet: { Zainab: [["halal"]], Yusuf: [["halal"]] } },
  { names: "Temi Ogunleye, +", group: "Amara's friends", reply: "Temi", day: "2026-12-10", stay: "kloof", shuttle: true, tables: "aloe" },
  { names: "Sophie Laurent, Camille Laurent", group: "Amara's friends", reply: "all", day: "2026-12-16", stay: "promenade", shuttle: true, tables: "aloe", diet: { Camille: [["vegan"]] } },
  { names: "Lerato Dlamini", group: "Amara's friends", reply: "all", day: "2026-12-05", stay: "own", tables: "aloe", message: "I'll be the one crying in isiZulu." },
  { names: "Grace Mensah, Kofi Mensah", group: "Amara's friends", reply: "all", day: "2026-12-17", stay: "help", tables: "aloe" },
  { names: "Oliver Grant, Beth Grant", group: "Daniel's friends", reply: "all", day: "2026-12-08", stay: "promenade", shuttle: true, tables: "disa" },
  { names: "Mateo Alvarez, +", group: "Daniel's friends", reply: "all", with: "Ines Duarte", day: "2026-12-18", stay: "kloof", shuttle: true, tables: "disa", diet: { Mateo: [["dairy-free"]] } },
  { names: "Jun Takahashi, Emi Takahashi", group: "Daniel's friends", reply: "Jun", day: "2026-12-19", stay: "kloof", tables: "disa", message: "Emi is due in October, so I'll be sending her photographs all night." },
  { names: "Ruth Cohen, David Cohen", group: "Daniel's friends", reply: "all", day: "2026-12-19", stay: "promenade", shuttle: true, diet: { Ruth: [["kosher"]], David: [["kosher"]] } },
  { names: "Pieter van Wyk, Anneke van Wyk", group: "Daniel's friends", reply: "all", only: DAY, day: "2026-12-20", stay: "own" },
  { names: "Nadia Petrova", group: "Neighbours and colleagues", reply: "all", only: DAY, events: DAY, day: "2026-12-21", stay: "help" },
  { names: "Samuel Boateng, Esi Boateng, Kwame Boateng*", as: "The Boateng family", group: "Amara's family", reply: "all", day: "2026-12-22", stay: "arum", diet: { Kwame: [["child's menu"]] } },
  { names: "Dr Helen Marsh", group: "Neighbours and colleagues", events: DAY, reply: "none", day: "2026-12-12" },
  { names: "Aisha Khan, Imran Khan", group: "Neighbours and colleagues", events: DAY, opened: true },
  { names: "Bola Akinwande, Dele Akinwande", group: "Amara's family", opened: true },
  { names: "Lucy Fraser, +", group: "Daniel's friends", opened: true },
  { names: "Noah Sinclair", group: "Daniel's friends" },
  { names: "Chiara Romano, Luca Romano", group: "Amara's friends", opened: true },
  { names: "Uncle Festus Okoro, Aunty Blessing Okoro", as: "Uncle Festus and Aunty Blessing", group: "Amara's family", note: "No email. Naledi calls them on Sundays." },
  { names: "Thandi Mokoena", group: "Neighbours and colleagues", events: CEREMONY, reply: "all", day: "2026-12-14", stay: "own" },
];

/** A small repeatable number generator, so the server and every browser build exactly the same list. */
function repeatable(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

export function seedState(): State {
  const random = repeatable(20271106);
  const log: LogEntry[] = [];
  const invitations = rows.map((row, n): Invitation => {
    const id = `inv-${n + 1}`;
    const people = row.names.split(",").map((s) => s.trim());
    const allowed = row.events ?? ALL;
    const first = (name: string) => name.split(" ")[0];
    const coming = (p: string) => (row.reply === "all" ? true : row.reply === "none" ? false : p === "+" ? !!row.with : (row.reply ?? "").split(" ").includes(first(p)));
    const guests: Guest[] = people.map((p, k) => ({
      id: `${id}-${k + 1}`,
      name: p === "+" ? "" : p.replace("*", ""),
      ...(p.endsWith("*") && { child: true }),
      ...(p === "+" && { companion: true }),
      ...(row.tables && coming(p) && { table: row.tables }),
    }));
    const names = guests.filter((g) => g.name).map((g) => g.name);
    const surnames = new Set(names.map((x) => x.split(" ").at(-1)));
    const household = row.as ?? (names.length === 2 && surnames.size === 1 ? `${names[0].split(" ")[0]} and ${names[1]}` : names.join(" and "));
    const salutation = row.as ?? names.map((x) => (x.startsWith("Dr ") || x.startsWith("Grandma") ? x.replace(" Nwosu", "") : first(x))).join(" and ");
    const email = `${names[0].toLowerCase().replace(/[^a-z ]/g, "").replaceAll(" ", ".")}@post.example`;
    const at = row.day ? `${row.day}T${String(8 + (n % 11)).padStart(2, "0")}:${String((n * 7) % 60).padStart(2, "0")}:00.000Z` : "";
    const reply: Reply | null = row.reply
      ? {
          at,
          by: row.note?.includes("phone") ? "Naledi Mokoena" : names[0],
          message: row.message ?? "",
          song: row.song ?? "",
          travel: { stay: row.stay ?? "", arrives: row.reply === "none" ? "" : (row.only ?? allowed).includes("drinks") ? "2027-11-04" : "2027-11-05", flight: "", shuttle: row.shuttle ?? false },
          guests: Object.fromEntries(
            people.map((p, k) => {
              const key = p === "+" ? "+" : first(p);
              const here = coming(p);
              const answer: GuestAnswer = { going: here ? (row.only ?? allowed) : [], name: p === "+" ? (row.with ?? "") : undefined, diet: row.diet?.[key]?.[0] ?? [], dietNote: row.diet?.[key]?.[1] ?? "", access: row.access?.[key] ?? "" };
              return [`${id}-${k + 1}`, answer];
            }),
          ),
        }
      : null;
    if (reply) {
      const yes = guests.filter((g) => reply.guests[g.id].going?.length).map((g) => g.name || row.with);
      log.push({ id: `log-${n}`, at, who: reply.by, invitation: id, what: yes.length ? `${yes.length > 1 ? `${yes.slice(0, -1).join(", ")} and ${yes.at(-1)} are` : `${yes[0]} is`} coming.` : `${names.join(" and ")} can't come.` });
    }
    return {
      id, household, salutation, group: row.group, email, guests, reply,
      code: row.code ?? newCode(random),
      oldCodes: row.code === "FKM7Q4XW9D" ? ["FKB3H6RTVC"] : [],
      phone: `+44 7700 900${String(100 + n)}`, // Ofcom reserves this range for fiction
      events: allowed,
      past: [],
      openedAt: reply || row.opened ? (at || "2026-12-05T10:00:00.000Z") : undefined,
      note: row.note ?? "",
    };
  });
  log.push({ id: "log-sent", at: "2026-12-02T09:00:00.000Z", who: "Naledi Mokoena", what: `Sent ${invitations.length} invitations.` });
  return {
    version: 1,
    events: structuredClone(events),
    changes: [],
    invitations,
    log: log.sort((a, b) => b.at.localeCompare(a.at)),
    alerts: [
      { id: "alert-1", at: "2026-12-08T16:03:00.000Z", kind: "access", invitation: "inv-10", what: "Grandma Ada Nwosu has an access request", why: "It may affect seating, transport or the route to the garden" },
    ],
    outbox: [],
    scheduled: [{ id: "reminder-1", date: "2027-06-01" }],
    repliesOpen: true,
  };
}

/** Sample invitations offered in the demo guide. */
export const samples = [
  { code: "FKM7Q4XW9D", who: "Folake", about: "Invited on her own, to all four parts of the weekend" },
  { code: "THR2V8NCPK", who: "Thomas", about: "May bring one guest, who isn't named yet" },
  { code: "KFR6W3HJTX", who: "The Okafor family", about: "Two adults and two children, each answering separately" },
  { code: "MGE9P5DBYA", who: "Margaret", about: "Invited to the ceremony only, and never shown the dinner" },
  { code: "PRM4T7ZGSN", who: "Priya and Marcus", about: "Already replied, so they see their answers and their pass" },
];
export const replacedCode = "FKB3H6RTVC";
