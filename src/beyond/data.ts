import type { Exhibit, Exhibitor, Partner, Poll, Session, Speaker, Table } from "./model.ts";

/** Everything here is invented: the makers, the objects, the partners and the numbers. */
const at = (d: number, h: number, m = 0) => Date.UTC(2028, 4, d, h, m);

export const exhibitors: Exhibitor[] = [
  { id: "hyphae", name: "Hyphae Lab", city: "Rotterdam", country: "Netherlands", founded: 2021, tagline: "Packaging that grows in a week and is gone in a season.", about: "Hyphae Lab grows protective packaging from mushroom roots and farm waste. Eight people, one warehouse and a great many trays.", site: "https://hyphaelab.example", email: "studio@hyphaelab.example" },
  { id: "vitro", name: "Atelier Vitro", city: "Lisbon", country: "Portugal", founded: 2018, tagline: "Old solar panels, made into glass you want to touch.", about: "A glass workshop that melts the cover sheets of retired solar panels into tiles for walls, counters and light.", site: "https://ateliervitro.example", email: "ola@ateliervitro.example" },
  { id: "tidewoven", name: "Tidewoven", city: "Reykjavík", country: "Iceland", founded: 2022, tagline: "Yarn from kelp, spun beside the harbour it came from.", about: "Tidewoven turns farmed kelp into a soft, strong yarn and sells it to weavers by the cone.", site: "https://tidewoven.example", email: "hello@tidewoven.example" },
  { id: "terra", name: "Terra Forma Studio", city: "Marrakech", country: "Morocco", founded: 2016, tagline: "Printed clay bricks that keep a wall cool with no power.", about: "Architects and potters working together on bricks whose shape pulls air through a wall.", site: "https://terraforma.example", email: "atelier@terraforma.example" },
  { id: "nord", name: "Nord & Nook", city: "Copenhagen", country: "Denmark", founded: 2014, tagline: "Lighting made to be repaired by whoever owns it.", about: "Nord & Nook makes lamps in small batches. Every part is sold separately, and every lamp opens with one coin.", site: "https://nordandnook.example", email: "studio@nordandnook.example" },
  { id: "plana", name: "Oficina Plana", city: "São Paulo", country: "Brazil", founded: 2019, tagline: "Furniture folded from a single sheet.", about: "A metal workshop that cuts and folds recycled aluminium into furniture with no welds and no screws.", site: "https://oficinaplana.example", email: "oi@oficinaplana.example" },
  { id: "hako", name: "Hako Works", city: "Osaka", country: "Japan", founded: 2011, tagline: "Storage that stacks, nests and outlives a house move.", about: "Hako Works makes cork and steel storage pieces that fit together in any order.", site: "https://hakoworks.example", email: "info@hakoworks.example" },
  { id: "sonnet", name: "Sonnet Audio", city: "Seoul", country: "South Korea", founded: 2020, tagline: "A speaker built around its own repair manual.", about: "Five engineers and a ceramicist making small speakers with standard parts and a printed guide inside the box.", site: "https://sonnetaudio.example", email: "team@sonnetaudio.example" },
  { id: "halde", name: "Studio Halde", city: "Berlin", country: "Germany", founded: 2015, tagline: "Slow machines for looking at.", about: "Studio Halde builds moving sculptures from offcuts, counterweights and patience.", site: "https://studiohalde.example", email: "post@studiohalde.example" },
  { id: "thread", name: "Common Thread", city: "Accra", country: "Ghana", founded: 2017, tagline: "Work made by many hands, a little each.", about: "A collective of weavers, welders and students who make large works together, one piece per person.", site: "https://commonthread.example", email: "akwaaba@commonthread.example" },
  { id: "lumen", name: "Lumen Field", city: "Mexico City", country: "Mexico", founded: 2019, tagline: "Rooms you can hear.", about: "Lumen Field makes spaces from colour and sound, usually in places that were built for something else.", site: "https://lumenfield.example", email: "hola@lumenfield.example" },
  { id: "sora", name: "Atelier Sora", city: "Kyoto", country: "Japan", founded: 2009, tagline: "Paper, folded until it holds the light.", about: "Atelier Sora folds washi paper into lanterns and, now and then, something much larger.", site: "https://ateliersora.example", email: "atelier@ateliersora.example" },
];

export const exhibits: Exhibit[] = [
  { id: "mycel", space: "gallery", exhibitor: "hyphae", title: "Mycel", kind: "Grown packaging", year: 2028, views: 1840, saves: 212, tags: ["material", "packaging", "compostable"],
    summary: "Protective packaging grown from mushroom roots in seven days.", story: ["Each block is grown in a mould from mushroom roots and the husks left after a harvest. After a week it's dried, and it stops growing.", "It protects like foam and breaks down in a garden in about forty days. The moulds are reused hundreds of times."],
    facts: [["Made from", "Mushroom roots and oat husks"], ["Grows in", "7 days"], ["Breaks down in", "About 40 days in soil"], ["Stage", "Pilot with two furniture makers"]] },
  { id: "loop", space: "gallery", exhibitor: "vitro", title: "Loop Glass", kind: "Recycled glass", year: 2027, views: 1422, saves: 167, tags: ["material", "glass", "recycled", "architecture"],
    summary: "Wall tiles cast from the glass of retired solar panels.", story: ["A solar panel lasts about thirty years. Its glass is hard to recycle because of what's baked onto it.", "Atelier Vitro melts it at a lower heat with a mineral that draws the residue out. The specks that stay are the pattern."],
    facts: [["Made from", "92% reclaimed panel glass"], ["Tile size", "20 by 40 cm"], ["Use", "Walls, counters and screens"], ["Stage", "In production"]], finishes: [{ name: "Sea", colour: "#4fb8a8" }, { name: "Smoke", colour: "#8b93a1" }, { name: "Amber", colour: "#e0a23c" }] },
  { id: "kelp", space: "gallery", exhibitor: "tidewoven", title: "Kelp Thread", kind: "Seaweed yarn", year: 2028, views: 1175, saves: 143, tags: ["material", "textile", "ocean"],
    summary: "A soft, strong yarn spun from farmed kelp.", story: ["Kelp grows half a metre a day and needs no land, fresh water or feed.", "Tidewoven presses it into a pulp, spins it wet and dries it on the harbour wall. The colour comes from the plant, so it changes with the season."],
    facts: [["Made from", "Sugar kelp, farmed offshore"], ["Feels like", "Linen, a little cooler"], ["Sold as", "500 g cones"], ["Stage", "Small batches each month"]] },
  { id: "airbrick", space: "gallery", exhibitor: "terra", title: "Air Brick", kind: "Cooling brick", year: 2028, views: 1630, saves: 198, tags: ["material", "architecture", "clay", "climate"],
    summary: "A printed clay brick that cools a wall without power.", story: ["The channels inside narrow as they go, so air speeds up and cools on its way through. Wetting the bricks in the morning does the rest.", "A test wall in Marrakech stayed six degrees cooler than the street. The design is free to print."],
    facts: [["Made from", "Local clay, printed and fired"], ["Cools by", "Up to 6°C in tests"], ["Power", "None"], ["Stage", "Open design, free to use"]] },
  { id: "tide", space: "showcase", exhibitor: "nord", title: "Tide Lamp", kind: "Table lamp", year: 2028, views: 2610, saves: 344, tags: ["lighting", "product", "repairable"],
    summary: "A table lamp you can open with a coin and repair yourself.", story: ["Turn the base a quarter with any coin and the lamp comes apart into five pieces. Each one can be bought separately.", "The shade is spun from one sheet of recycled aluminium. The light warms as you dim it."],
    facts: [["Price", "€240"], ["Size", "38 cm tall"], ["Light", "Warm dimming, 2,200 to 2,700 K"], ["Guarantee", "25 years, parts for longer"], ["Ships", "Worldwide in 2 weeks"]],
    finishes: [{ name: "Ember", colour: "#ff4b1f" }, { name: "Chalk", colour: "#eeebe3" }, { name: "Ink", colour: "#1c1f2b" }, { name: "Moss", colour: "#5d7a52" }], switch: "Light" },
  { id: "fold", space: "showcase", exhibitor: "plana", title: "Fold Chair", kind: "Chair", year: 2027, views: 2204, saves: 281, tags: ["furniture", "product", "aluminium", "recycled"],
    summary: "A chair cut and folded from one sheet of recycled aluminium.", story: ["It arrives flat. Six folds along the scored lines and it's a chair, with nothing to tighten later.", "When it's finally worn out, it goes into the recycling as one clean piece of metal."],
    facts: [["Price", "€310"], ["Weight", "4.1 kg"], ["Made from", "One sheet, 100% recycled"], ["Ships", "Flat, in a 4 cm box"]], finishes: [{ name: "Signal", colour: "#ff4b1f" }, { name: "Cobalt", colour: "#2b44ff" }, { name: "Raw", colour: "#c5c8cc" }] },
  { id: "stack", space: "showcase", exhibitor: "hako", title: "Stack", kind: "Storage", year: 2026, views: 1508, saves: 176, tags: ["furniture", "storage", "product", "cork"],
    summary: "Cork and steel pieces that stack into a stool, a table or a shelf.", story: ["Four shapes, one diameter. They sit on each other in any order and lock with a quarter turn.", "People buy two and come back for more, which is how Hako Works likes it."],
    facts: [["Price", "From €58 a piece"], ["Made from", "Cork and powder-coated steel"], ["Holds", "120 kg as a stool"], ["Ships", "Worldwide"]], finishes: [{ name: "Citron", colour: "#cfe82e" }, { name: "Rose", colour: "#ff8fb5" }, { name: "Sky", colour: "#8fc4ff" }] },
  { id: "orbit", space: "showcase", exhibitor: "sonnet", title: "Orbit", kind: "Speaker", year: 2028, views: 1986, saves: 239, tags: ["audio", "product", "ceramic", "repairable"],
    summary: "A ceramic speaker held together by one ring and no glue.", story: ["Undo the ring and the two halves lift apart. The parts inside are standard sizes, listed in the booklet under the lid.", "The ceramic shell is made nearby, so each one is a slightly different white."],
    facts: [["Price", "€420"], ["Size", "19 cm across"], ["Plays for", "14 hours"], ["Battery", "Standard cell, swap it in a minute"]], finishes: [{ name: "Bone", colour: "#ece7dc" }, { name: "Slate", colour: "#3c4250" }, { name: "Clay", colour: "#c9734f" }] },
  { id: "weather", space: "installations", exhibitor: "halde", title: "Slow Weather", kind: "Moving sculpture", year: 2028, views: 1320, saves: 188, tags: ["installation", "kinetic", "sculpture"],
    summary: "Nine discs that turn on the air a room already has.", story: ["Nothing drives it. Each disc is balanced so finely that a door opening down the hall is enough.", "Studio Halde call it a clock for people who don't need to know the time."],
    facts: [["Made from", "Aluminium offcuts and piano wire"], ["Size", "3.2 m across"], ["Moves by", "Air alone"], ["Made for", "Form & Future 2028"]] },
  { id: "hands", space: "installations", exhibitor: "thread", title: "A Thousand Hands", kind: "Collective work", year: 2028, views: 1764, saves: 256, tags: ["installation", "collective", "craft"],
    summary: "A field of a thousand rods, each made by a different person.", story: ["Common Thread sent a brass rod to a thousand people in Accra and asked for it back, changed. Some were bent, some bound in cloth, one came back with a bird's nest.", "Together they move like long grass. Online, they answer to your pointer."],
    facts: [["Made by", "1,000 people in Accra"], ["Made from", "Brass rod, 90 cm each"], ["Took", "Five months"], ["Made for", "Form & Future 2028"]] },
  { id: "echo", space: "installations", exhibitor: "lumen", title: "Echo Room", kind: "Walk-through", year: 2028, views: 1489, saves: 201, tags: ["installation", "colour", "sound"],
    summary: "Seven arches that change colour as you pass through them.", story: ["Each arch is tuned a note apart. Walk through and you play a scale, slowly.", "Lumen Field built the first one in a disused swimming pool. This is the first that has no walls around it at all."],
    facts: [["Made from", "Bent steel tube and pigment"], ["Length", "9 m"], ["Sound", "Seven notes, one per arch"], ["Made for", "Form & Future 2028"]] },
  { id: "moon", space: "installations", exhibitor: "sora", title: "Paper Moon", kind: "Light sculpture", year: 2028, views: 2130, saves: 327, tags: ["installation", "paper", "lighting"],
    summary: "A two-metre moon folded from a single run of paper.", story: ["Eighty folded panels, no glue. The paper is made in the hills north of Kyoto from mulberry bark.", "It's lit from inside by one small lamp, and it's a different colour at every hour."],
    facts: [["Made from", "Mulberry paper and one lamp"], ["Size", "2 m across"], ["Folds", "1,920"], ["Made for", "Form & Future 2028"]], switch: "Light" },
];

export const partners: Partner[] = [
  { id: "aldermoor", name: "Aldermoor", role: "Principal partner", colour: "#16324a", about: "A lender to small makers. Aldermoor has paid for the exhibition to stay free to visit for its first three years.", site: "https://aldermoor.example" },
  { id: "fernhaus", name: "Fernhaus", role: "Materials partner", colour: "#3f6b4d", about: "A timber merchant that sells only wood it can trace to the tree. Fernhaus funds the Innovation gallery.", site: "https://fernhaus.example" },
  { id: "kiln", name: "Kiln & Co", role: "Showcase partner", colour: "#a4411f", about: "Tile makers since 1931. Kiln & Co pays the shipping for every showcase maker's first hundred orders.", site: "https://kilnandco.example" },
  { id: "paperwright", name: "Paperwright", role: "Print partner", colour: "#2a2a2a", about: "A printer that works only on recycled stock. Paperwright prints the catalogue, which you can order at cost.", site: "https://paperwright.example" },
];

export const speakers: Speaker[] = [
  { id: "elif", name: "Elif Demir", job: "Curator, Form & Future Studio" },
  { id: "maren", name: "Maren Solvik", job: "Design director, Nord & Nook" },
  { id: "kofi", name: "Dr Kofi Asante", job: "Materials scientist, Hyphae Lab" },
  { id: "luiza", name: "Luiza Prado", job: "Founder, Oficina Plana" },
  { id: "aiko", name: "Aiko Morita", job: "Artist, Atelier Sora" },
  { id: "yaw", name: "Yaw Darko", job: "Organiser, Common Thread" },
];

export const sessions: Session[] = [
  { id: "film", kind: "Film", title: "A walk through the exhibition", start: at(4, 16), minutes: 15, speakers: ["elif"], film: "/recordings/beyond-walk.mp4", about: "The curator's opening film: six spaces and twelve works in a little under a minute. Start here if you have very little time." },
  { id: "grow", kind: "Talk", title: "Growing a material instead of making it", start: at(5, 13), minutes: 40, speakers: ["kofi"], exhibit: "mycel", about: "What it takes to move a grown material from a lab tray to a loading bay, and what went wrong on the way." },
  { id: "repair", kind: "Talk", title: "Designing for repair", start: at(6, 14, 30), minutes: 45, speakers: ["maren", "elif"], exhibit: "tide", about: "Why Nord & Nook sells every part of every lamp, what it costs them, and whether anyone actually repairs anything." },
  { id: "chair", kind: "Talk", title: "What a chair costs the planet", start: at(6, 17), minutes: 45, speakers: ["luiza"], exhibit: "fold", about: "Luiza Prado follows one chair from scrap yard to living room and counts what it uses on the way." },
  { id: "light", kind: "Conversation", title: "Light without waste", start: at(7, 10), minutes: 45, speakers: ["aiko", "maren"], exhibit: "moon", about: "A paper artist and a lamp maker on brightness, darkness and how little light a room really needs." },
  { id: "visit", kind: "Studio visit", title: "Inside Common Thread, Accra", start: at(7, 10, 30), minutes: 45, speakers: ["yaw"], exhibit: "hands", about: "A live walk around the workshop where a thousand rods came home, with the people who changed them." },
  { id: "sell", kind: "Talk", title: "Selling design online, honestly", start: at(9, 15), minutes: 40, speakers: ["luiza", "kofi"], about: "Two small makers on photographs that don't lie, delivery times that do, and what to say when it's late." },
  { id: "close", kind: "Conversation", title: "Closing conversation: what lasts", start: at(14, 16), minutes: 60, speakers: ["elif", "aiko", "yaw"], about: "The curator and two artists look back over eleven days and argue, kindly, about what will still matter in ten years." },
];

export const tables: Table[] = [
  { id: "t-material", topic: "Finding a factory for a new material", host: "kofi", start: at(6, 16), minutes: 30, seats: 8, taken: 5 },
  { id: "t-price", topic: "Pricing your first product", host: "luiza", start: at(6, 18), minutes: 30, seats: 8, taken: 8 },
  { id: "t-commission", topic: "Getting your first commission", host: "aiko", start: at(7, 12), minutes: 30, seats: 8, taken: 3 },
];

export const polls: Poll[] = [
  { id: "p-repair", session: "repair", question: "When something you own breaks, what do you usually do?", options: ["Repair it myself", "Pay someone to repair it", "Replace it", "Keep it broken in a drawer"], votes: [212, 148, 301, 187] },
];

/** A reply from the exhibitor that arrives while you're looking around, so the conversation can be seen from both sides. */
export const cannedReply = "Thank you for writing. Yes, we ship there, and it takes about two weeks. I've put a spare bulb module in the notes for your order in case you'd like one. Maren";
