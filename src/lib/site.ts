export const site = {
  name: "The Event Link",
  tagline: "Digital Solutions, Designed Around Your Event.",
  description:
    "Custom event websites, digital invitations, registration, guest management and QR check-in, designed and built around your event.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

/**
 * Contact details and social links shown in the footer and on the contact page.
 * An empty value shows a "to be added" note. Set `showPlaceholders` to false
 * before launch to hide anything that is still empty.
 */
export const showPlaceholders = true;
export const contact = { email: "", phone: "" };
export const social = [
  { label: "LinkedIn", href: "" },
  { label: "Instagram", href: "" },
  { label: "Facebook", href: "" },
  { label: "TikTok", href: "" },
  { label: "X", href: "" },
];

export const nav = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/solutions", label: "Solutions" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/work", label: "Our Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Prices and limits shown on the Services page and in the FAQ. */
export const packages = [
  {
    name: "Event site",
    price: "$150 to $450",
    summary: "A branded site for one event, with replies collected in one place.",
    includes: ["Event site in your event's branding", "Schedule, venue and gallery pages", "RSVP form and guest reply list"],
    limits: "One event, up to 150 guests, two rounds of changes",
  },
  {
    name: "Registration and check-in",
    price: "$500 to $1,500",
    summary: "Everything from the first sign-up to the final attendance report.",
    includes: [
      "Everything in Event site",
      "Registration form with your own questions",
      "A QR ticket for every guest",
      "Phone check-in for your door team",
      "Organizer dashboard and attendance export",
    ],
    limits: "One event, up to 500 guests, two rounds of changes",
    featured: true,
  },
  {
    name: "Custom build",
    price: "From $1,500",
    summary: "For requirements an off-the-shelf platform can't handle.",
    includes: ["Speaker, sponsor or exhibitor portals", "Connections to the tools you already use", "One system across several events"],
    limits: "Starts with paid discovery, then a fixed quote",
  },
];

/** Choices in the inquiry form. */
export const options = {
  eventType: [
    "Wedding or private celebration",
    "Conference or summit",
    "Corporate event",
    "Exhibition or trade show",
    "Festival or entertainment event",
    "Educational or nonprofit event",
    "Something else",
  ],
  attendees: ["Up to 150", "151 to 500", "501 to 2,000", "More than 2,000", "Not sure yet"],
  budget: ["Under $500", "$500 to $1,500", "$1,500 to $5,000", "More than $5,000", "Not sure yet"],
  services: [
    "Event website",
    "Digital invitations",
    "Registration and RSVP",
    "Guest management",
    "QR code check-in",
    "Event management system",
    "Interactive experience",
    "Custom application or integration",
    "Not sure yet",
  ],
};
