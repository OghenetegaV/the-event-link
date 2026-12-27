import type { Company, Day, Format, HallId, Session, Speaker, ThemeId } from "./model.ts";

/** The programme, speakers and companies are all invented for this concept. */

type S = [id: string, theme: ThemeId, format: Format, start: string, end: string, hall: HallId, speakers: string, title: string, about: string];
const programme: Record<Day, S[]> = {
  1: [
    ["opening", "machines", "Keynote", "09:30", "10:15", "main", "okonjo", "Who signed off on that?", "Three decisions made last year by software, traced back to the people who thought someone else was checking. An opening talk about keeping responsibility attached to a name."],
    ["small-models", "machines", "Talk", "10:45", "11:30", "main", "varga", "Small models, serious work", "Why a hospital group replaced one enormous model with eleven small ones, and what it cost, saved and broke."],
    ["credit-invisible", "money", "Panel", "10:45", "11:30", "two", "mbeki,laurier,tanaka", "Four billion people without a credit score", "Lenders, a regulator's adviser and a market trader's union on what to measure when there is nothing on file."],
    ["heat-map", "cities", "Talk", "10:45", "11:30", "studio", "ferreira", "The street that stayed cool", "One street in Lisbon runs six degrees cooler than its neighbours. This is how the city found out why, and copied it."],
    ["ws-prompt-audit", "machines", "Workshop", "10:45", "12:15", "ws1", "osei", "Audit an automated decision in 90 minutes", "Bring a laptop. You'll take a real loan refusal apart, find where it went wrong and write the letter the customer should have had."],
    ["four-days", "work", "Talk", "11:45", "12:30", "two", "novak", "Two years into the four-day week", "What a 600-person logistics firm got right, what it quietly reversed, and the one meeting that had to die."],
    ["grid", "cities", "Panel", "11:45", "12:30", "main", "haddad,sorensen", "When everyone plugs in at six", "Grid operators explain the ten minutes of the day that keep them awake, and what buildings can do about it."],
    ["settle", "money", "Talk", "13:45", "14:30", "two", "laurier", "Settled in nine seconds", "Following one payment from a flower farm in Nakuru to a shop in Rotterdam, and everyone who used to take a slice of it."],
    ["trust", "machines", "Panel", "13:45", "14:30", "main", "okonjo,osei,varga", "Would you let it hire you?", "Three people who build, audit and refuse to buy hiring software argue about where the line is."],
    ["ws-first-jobs", "work", "Workshop", "13:45", "15:15", "ws2", "achebe", "Redesign a first job", "If software does the junior work, how does anyone become senior? Leave with a one-page plan for your own team."],
    ["repair", "work", "Talk", "14:45", "15:30", "studio", "whitlock", "The last person who can fix it", "How factories are recording what their oldest engineers know before they retire, and what a camera can't capture."],
    ["water", "cities", "Keynote", "16:00", "16:45", "main", "ferreira", "A city with nineteen days of water", "The plan, the arguments and the spreadsheets behind a city that came close to turning off its taps."],
  ],
  2: [
    ["long-money", "money", "Keynote", "09:30", "10:15", "main", "mbeki", "Patient money in an impatient decade", "What pension funds in three countries learned from backing companies that needed fifteen years, not five."],
    ["agents", "machines", "Talk", "10:45", "11:30", "main", "kaur", "Giving software a budget", "A team let an assistant spend £50,000 of its own money on supplies. Here are the receipts."],
    ["night-bus", "cities", "Talk", "10:45", "11:30", "studio", "adeleke", "Designing the 3am bus", "Night workers keep cities alive on the worst transport they offer. What changed when they drew the routes."],
    ["skills", "work", "Panel", "10:45", "11:30", "two", "achebe,novak,romero", "Hire for the job after this one", "Recruiters and a union organizer on hiring for what someone could learn, and how to do it fairly."],
    ["ws-pricing", "money", "Workshop", "10:45", "12:15", "ws1", "tanaka", "Price it for someone poorer than you", "A practical session on prices that work in more than one economy. Bring a product you know well."],
    ["flood", "cities", "Talk", "11:45", "12:30", "main", "sorensen", "Living with the river, not behind it", "Copenhagen turned its parks into places that are allowed to flood. The numbers after five winters."],
    ["fraud", "money", "Talk", "11:45", "12:30", "two", "moreau", "The voice was his. He was asleep.", "Inside a cloned-voice fraud that nearly emptied a family business, told by the bank that stopped it."],
    ["red-team", "machines", "Talk", "13:45", "14:30", "studio", "lindqvist", "Paid to break it", "A professional troublemaker on the five questions that find the worst fault in any automated system."],
    ["cooling", "cities", "Panel", "13:45", "14:30", "main", "haddad,ferreira,adeleke", "Who gets the shade?", "Trees, awnings and air conditioning are not shared out evenly. Three cities show their maps."],
    ["ws-handover", "work", "Workshop", "13:45", "15:15", "ws2", "whitlock", "Hand over before you leave", "Interview a colleague, record what matters and turn it into something the next person will actually use."],
    ["open-books", "work", "Talk", "14:45", "15:30", "two", "romero", "We published everyone's salary", "What happened in the first week, the first quarter and the first year."],
    ["explain", "machines", "Keynote", "16:00", "16:45", "main", "kaur", "Explain it to my mother", "If a system changes someone's life, it should be able to say why, in words they'd use. A demonstration, live."],
  ],
  3: [
    ["tools", "work", "Keynote", "09:30", "10:15", "main", "achebe", "The tools we'll be judged by", "What a century of workplace technology tells us about the choices companies are making this year."],
    ["ports", "money", "Talk", "10:45", "11:30", "two", "moreau", "Paperwork is the slowest ship", "A container crosses an ocean in twelve days and waits nine for a form. Fixing the nine."],
    ["concrete", "cities", "Talk", "10:45", "11:30", "main", "haddad", "Concrete that waits", "Buildings designed to be taken apart, and the first ones that have been."],
    ["guardrails", "machines", "Panel", "10:45", "11:30", "studio", "lindqvist,osei,kaur", "Rules that survive contact", "Regulators, builders and auditors compare the rules that worked with the ones that only read well."],
    ["ws-heat-plan", "cities", "Workshop", "10:45", "12:15", "ws1", "ferreira", "Write your building's heat plan", "Use your own building. Leave with a plan for its hottest week and a list of who needs checking on."],
    ["care", "work", "Talk", "11:45", "12:30", "main", "romero", "Care is infrastructure", "What happened to staffing, sickness and profit when a retailer paid for childcare."],
    ["tiny-loans", "money", "Panel", "11:45", "12:30", "two", "mbeki,tanaka", "The loan that costs less than the paperwork", "How to lend £20 without losing money or dignity."],
    ["sensors", "cities", "Talk", "13:45", "14:30", "studio", "adeleke", "A thousand sensors nobody reads", "How one transport authority threw away most of its data and got better at its job."],
    ["insure", "money", "Talk", "13:45", "14:30", "main", "laurier", "Insuring the uninsurable", "Farms, floods and a payout that arrives before the claim form."],
    ["ws-incident", "machines", "Workshop", "13:45", "15:15", "ws2", "lindqvist", "Practise the worst day", "Your system has just done something terrible. You have 90 minutes, a press office and an angry regulator."],
    ["teams", "work", "Talk", "14:45", "15:30", "two", "novak", "Smaller teams, longer memories", "Why one company stopped reorganizing for three years, and what it could suddenly see."],
    ["closing", "work", "Keynote", "16:00", "16:45", "main", "okonjo,achebe", "What we'll be asked in 2040", "Two of the summit's speakers write the questions our successors will put to us, and try to answer them."],
  ],
};
export const sessions: Session[] = ([1, 2, 3] as Day[]).flatMap((day) =>
  programme[day].map(([id, theme, format, start, end, hall, speakers, title, about]) => ({ id, theme, format, day, start, end, hall, speakers: speakers.split(","), title, about, ...(format === "Workshop" && { reserve: true }) })));

type P = [id: string, name: string, role: string, org: string, theme: ThemeId, bio: string, done: string, arrives: string, stay: string];
const people: P[] = [
  ["okonjo", "Dr Adaeze Hale", "Director", "Institute for Accountable Systems", "machines", "Adaeze investigates automated decisions after they go wrong. She has given evidence to four public inquiries and still reads every appendix.", "bio headshot slides needs", "2027-10-11", "Dockside Hotel"],
  ["varga", "Lili Varga", "Head of applied research", "Mercy Vale Hospitals", "machines", "Lili builds small, dull, dependable models for hospitals. Before that she was a radiographer.", "bio headshot slides needs", "2027-10-11", "Dockside Hotel"],
  ["osei", "Kwabena Osei", "Algorithm auditor", "Osei & Partners", "machines", "Kwabena audits lending and hiring systems, and teaches other people to do it without him.", "bio headshot needs", "2027-10-11", "Dockside Hotel"],
  ["kaur", "Simran Kaur", "Founder", "Plainspoken", "machines", "Simran's company turns system decisions into sentences people understand. Her mother tests every release.", "bio headshot needs", "2027-10-12", "Dockside Hotel"],
  ["lindqvist", "Elsa Lindqvist", "Safety tester", "Independent", "machines", "Elsa is paid to break things politely. She writes the reports nobody wants and everybody needs.", "bio headshot slides needs", "2027-10-12", "Making her own way"],
  ["mbeki", "Thandeka Mbeki-Rowe", "Chief investment officer", "Southern Teachers' Fund", "money", "Thandeka invests the pensions of 300,000 teachers and thinks in decades.", "bio headshot slides needs", "2027-10-11", "Dockside Hotel"],
  ["laurier", "Camille Laurier", "Head of cross-border payments", "Fernbank Pay", "money", "Camille has spent twelve years removing middlemen, including, twice, her own job.", "bio headshot needs", "2027-10-11", "Dockside Hotel"],
  ["tanaka", "Haruto Tanaka", "Economist", "Market Traders' Union", "money", "Haruto studies prices from behind a market stall every Saturday.", "bio headshot slides", "2027-10-11", "Dockside Hotel"],
  ["moreau", "Étienne Moreau", "Fraud investigator", "Harbour & Pike Bank", "money", "Étienne spent a decade in shipping before he moved to fraud. He says the paperwork is the same.", "bio headshot slides needs", "2027-10-12", "Dockside Hotel"],
  ["ferreira", "Inês Ferreira", "Chief heat officer", "Cool Streets Lisbon", "cities", "Inês measures streets with a thermometer on a bicycle, then argues for trees.", "bio headshot slides needs", "2027-10-11", "Dockside Hotel"],
  ["haddad", "Rami Haddad", "Structural engineer", "Haddad Quill", "cities", "Rami designs buildings with instructions for taking them down again.", "bio headshot needs", "2027-10-11", "Dockside Hotel"],
  ["sorensen", "Freja Sørensen", "Landscape engineer", "Vand Studio", "cities", "Freja makes parks that are good at being underwater.", "bio headshot slides needs", "2027-10-11", "Dockside Hotel"],
  ["adeleke", "Tobi Adeleke", "Service designer", "Night Network", "cities", "Tobi rode every night bus in Lagos and Leeds before suggesting a change to either.", "bio headshot", "2027-10-12", "Dockside Hotel"],
  ["novak", "Petra Novak", "Chief operating officer", "Longhaul Logistics", "work", "Petra runs 600 people and four warehouses on a four-day week, with footnotes.", "bio headshot slides needs", "2027-10-11", "Dockside Hotel"],
  ["achebe", "Prof. Uzo Achebe-Lindt", "Historian of work", "Northmoor University", "work", "Uzo studies what happened the last six times everyone said work was finished.", "bio headshot slides needs", "2027-10-11", "Dockside Hotel"],
  ["whitlock", "George Whitlock", "Master toolmaker", "Whitlock Precision", "work", "George has 51 years on the shop floor and a new job writing it all down.", "bio headshot slides needs", "2027-10-12", "Making his own way"],
  ["romero", "Lucía Romero", "People director", "Mercado Verde", "work", "Lucía published her own salary first.", "bio headshot slides needs", "2027-10-12", "Dockside Hotel"],
];
const speakerCode = (id: string) => `SPK-${id.slice(0, 5).toUpperCase()}`;
export const speakers: Speaker[] = people.map(([id, name, role, org, theme, bio, done, arrives, stay]) => ({
  id, name, role, org, theme, bio, arrives, stay, code: speakerCode(id), done: done.split(" ") as Speaker["done"],
  ...(done.includes("slides") && { slidesName: `${id}-slides.pdf` }),
  ...(id === "osei" && { needs: "Lapel microphone, and somewhere to sit between sessions." }),
  notes: id === "osei" ? [{ at: "2027-09-14T09:20:00.000Z", from: "Programme team", text: "Your workshop is full, with people waiting. Could you send the worksheet by 1 October so we can print it?" }] : [],
}));

type C = [id: string, name: string, kind: Company["kind"], where: string, theme: ThemeId, places: number, line: string, about: string];
const firms: C[] = [
  ["fernbank", "Fernbank Pay", "sponsor", "Lead", "money", 20, "Payments that arrive", "Moves money between 40 countries for small exporters."],
  ["northgrid", "Northgrid", "sponsor", "Major", "cities", 14, "Power, balanced", "Helps buildings use electricity when there's plenty of it."],
  ["plainspoken", "Plainspoken", "sponsor", "Major", "machines", 14, "Decisions, in words", "Turns automated decisions into explanations people understand."],
  ["mercadoverde", "Mercado Verde", "sponsor", "Supporting", "work", 8, "Groceries, fairly", "A supermarket cooperative owned by the people who work in it."],
  ["longhaul", "Longhaul Logistics", "sponsor", "Supporting", "work", 8, "Four days, delivered", "Warehousing and freight on a four-day week."],
  ["bramble", "Bramble Robotics", "exhibitor", "E01", "machines", 6, "Robots that ask first", "Picking robots for small farms. Ask to see one choose a tomato."],
  ["tallyhouse", "Tallyhouse", "exhibitor", "E02", "money", 5, "Books for market traders", "Bookkeeping by voice note, in nine languages."],
  ["coolstreet", "Coolstreet", "exhibitor", "E03", "cities", 5, "Shade as a service", "Street canopies that go up in a day and come down in winter."],
  ["mentorloop", "Second Shift", "exhibitor", "E04", "work", 4, "Skills, handed on", "Pairs people about to retire with people about to start."],
  ["rivet", "Rivet & Row", "exhibitor", "E05", "cities", 5, "Buildings with an undo", "Bolted timber frames designed to be moved."],
  ["glasswing", "Glasswing Labs", "exhibitor", "E06", "machines", 6, "See what it saw", "Records what an automated system knew at the moment it decided."],
  ["pennywise", "Pocketbridge", "exhibitor", "E07", "money", 4, "Small loans, plainly", "Loans under £100 with one page of terms."],
  ["tidewell", "Tidewell", "exhibitor", "E08", "cities", 5, "Know before it floods", "River sensors a parish council can afford."],
  ["deskless", "Deskless", "exhibitor", "E09", "work", 4, "Rotas people can live with", "Shift planning that starts with when people can work."],
  ["openledger", "Ferry & Form", "exhibitor", "E10", "money", 4, "Customs, untangled", "One form for a shipment instead of eleven."],
];
export const companies: Company[] = firms.map(([id, name, kind, where, theme, places, line, about]) => ({
  id, name, kind, theme, places, line, about, code: `${kind === "sponsor" ? "SPN" : "EXH"}-${id.slice(0, 5).toUpperCase()}`, leads: [],
  ...(kind === "sponsor" ? { tier: where as Company["tier"] } : { stand: where, setup: `Monday 11 October, ${["07:00", "09:00", "11:00", "13:00", "15:00"][Number(where.slice(1)) % 5]} to ${["09:00", "11:00", "13:00", "15:00", "17:00"][Number(where.slice(1)) % 5]}. Use the dock entrance on Tidal Lane.` }),
}));
export const vipCode = "VIP-NEXUS27";
