import type { Category, DoorId, Guest, Zone } from "./model.ts";

/** 2,000 invented guests, the same every time. No real person or company is listed. */
function seeded(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const first = "Adaeze Chinedu Ngozi Emeka Ifeoma Obinna Chiamaka Uchenna Nkechi Kelechi Amaka Ikenna Oluwaseun Folake Babajide Titilayo Adebayo Yetunde Olumide Funmilayo Tunde Bukola Kayode Temitope Damilola Ayodele Morenike Segun Bisi Femi Aisha Ibrahim Fatima Musa Halima Yusuf Zainab Sani Hauwa Bello Amina Kabir Efe Oghenekaro Ese Tega Onome Edidiong Ekaette Idara Uduak Tamuno Ibinabo Boma Daniel Grace Samuel Ruth Michael Esther Joseph Blessing Peter Joy David Mercy Victor Patience Kwame Abena Thandiwe Sipho Wanjiru Kofi Naledi Amara Chidi Zara Tobi Simi Dayo Kunle Lola Nneka Ebuka Somto Dapo Wale Sade Remi Jide Yemi Bola".split(" ");
const last = "Okonkwo Adeyemi Balogun Nwosu Eze Okafor Ibrahim Bello Abubakar Olawale Adeleke Obi Chukwu Ogunleye Bakare Lawal Onyeka Udoh Etim Okoro Afolabi Ajayi Olanrewaju Nnamdi Uzor Danjuma Yakubu Akpan Essien Briggs Dokubo Ogbonna Anyanwu Fashola Sanusi Oyelaran Madu Igwe Ekwueme Oladipo Akinola Salami Odukoya Emenike Nwachukwu Ogunbiyi Mohammed Usman Aliyu Garba Okereke Ejiofor Iwuchukwu Adegoke Babatunde Coker Williams Johnson Thomas George Mensah Boateng Dlamini Kamau Otieno Ndlovu Asante Onuoha Amadi Ezeh Umeh Agbaje Shittu Idowu Kolawole Popoola Oyebanji Fagbemi Ojo Alabi Adewale Omotayo".split(" ");
const firms = "Lagoon Capital|Harbourline Logistics|Savannah Foods|Pearl Atlantic Bank|Brightwell Energy|Kora Telecoms|Ironwood Construction|Tidewater Shipping|Greenfield Agro|Sunbird Airlines|Nimbus Cloud|Cedar & Stone Architects|Palmgrove Hotels|Bluecrest Insurance|Zenith Grains|Redline Motors|Coral Health|Summit Cement|Eko Fibre|Riverstone Partners|Baobab Media|Lumen Solar|Mainland Breweries|Oriel Pharma|Kite Payments|Ledgerwise|Marigold Retail|Anchor Freight|Northgate Steel|Harmattan Films|Quay Street Law|Azure Property|Tropic Textiles|Meridian Foundation|Calabash Studios|Delta Marine|Onward Schools|Pivot Advisory|Canopy Ventures|Skyline Events".split("|");
const press = "The Lagos Ledger|Business Morning|Marina FM|Coastline TV|The Trade Wire|Naira Weekly".split("|");
const awards = "Founder of the Year|Best Workplace|Exporter of the Year|Young Business Leader|Innovation in Finance|Sustainable Business|Community Impact|Manufacturer of the Year".split("|");
const letters = "ABCDEFGHJKMNPQRSTVWXYZ23456789";

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
/** Four letters that only the organizer's system can work out for a pass code. A real system would sign passes on a server. */
export function seal(code: string) { let h = hash(`${code}/meridian-honours-27`), out = ""; for (let i = 0; i < 4; i++) { out += letters[h % letters.length]; h = Math.floor(h / letters.length); } return out; }
export const token = (code: string) => `EP27.${code}.${seal(code)}`;
export const pretty = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

function build() {
  const r = seeded(20271120), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) / 0.7071; };
  const used = new Set<string>();
  const code = () => { for (;;) { let c = ""; for (let i = 0; i < 8; i++) c += letters[Math.floor(r() * letters.length)]; if (!used.has(c)) { used.add(c); return c; } } };
  const list: Guest[] = [];
  const add = (category: Category, fixed: Partial<Guest> = {}, planned = true) => {
    const name = fixed.name ?? `${pick(first)} ${pick(last)}`, company = fixed.company ?? (category === "media" ? pick(press) : pick(firms));
    const n = list.length + 1, g: Guest = { id: `g${n}`, code: code(), name, company, category, email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@${company.toLowerCase().replace(/[^a-z]+/g, "")}.example`, phone: `080${String(Math.floor(r() * 1e8)).padStart(8, "0")}`, ...fixed };
    if (category !== "media") g.table = `Table ${1 + Math.floor((n * 7) % 190)}`;
    if (category === "nominee" && !g.note) g.note = `Nominated: ${pick(awards)}`;
    if (category === "guest" && r() < 0.15) g.extra = ["after" as Zone];
    const shows = r() < (category === "vip" ? 0.94 : category === "media" ? 0.9 : 0.87), at = Math.min(148, Math.max(1.5, 62 + gauss() * 25)), door = (r() < 0.4 ? "main-a" : r() < 0.58 ? "main-b" : "main-c") as DoorId;
    const lounge = r() < 0.72 ? at + 4 + r() * 22 : undefined, seat = Math.max(at + 6, 104 + gauss() * 7);
    if (planned && shows && !g.cancelled) g.plan = { at, door, hall: seat, vip: category === "vip" || category === "sponsor" ? lounge : undefined };
    list.push(g);
    return g;
  };
  // The guests the demo's sample passes belong to. Their evenings are fixed, so each pass behaves the same for every visitor.
  add("nominee", { name: "Adaeze Okonkwo", company: "Lumen Solar", note: "Nominated: Sustainable Business" }, false);
  add("vip", { name: "Chief Babatunde Ajayi", company: "Meridian Foundation", note: "Guest of honour. Please walk him to the VIP lounge." }, false);
  add("guest", { name: "Tolani Adeyemi", company: "Kite Payments" }, false).plan = { at: 42.4, door: "main-b", hall: 108 };
  add("guest", { name: "Kemi Balogun", company: "Harbourline Logistics" }, false);
  add("guest", { name: "Emeka Nwosu", company: "Ironwood Construction" }, false);
  add("guest", { name: "Segun Ojo", company: "Redline Motors", cancelled: "Replaced on 16 November after he reported his phone stolen. A new pass was sent to him." }, false);
  add("guest", { name: "Oluwaseun Olanrewaju", company: "Pearl Atlantic Bank", note: "Uses a wheelchair. The step-free route is through door B." }, false);
  add("media", { name: "Halima Sani", company: "Business Morning", note: "Camera crew of two. Press desk is to the left of door C." }, false);
  for (let i = 0; i < 58; i++) add("vip");
  for (let i = 0; i < 179; i++) add("nominee");
  for (let i = 0; i < 240; i++) add("sponsor");
  for (let i = 0; i < 69; i++) add("media");
  while (list.length < 2000) add("guest");
  // Three things the evening has in store: a pass shown twice, and a pass used at two doors while one of them had no signal.
  const twice = list.find((g) => g.plan && g.plan.door === "main-a" && g.plan.at > 49 && g.plan.at < 52)!;
  const shared = list.find((g) => g.category === "guest" && g.plan && g.plan.door === "main-c" && g.plan.at > 73 && g.plan.at < 79)!;
  return { list, twice, shared };
}
const made = build();
export const guests = made.list;
export const sample = { valid: guests[0], vip: guests[1], used: guests[2], offline: guests[3], general: guests[4], cancelled: guests[5], misspelt: guests[6], media: guests[7], twice: made.twice, shared: made.shared };
