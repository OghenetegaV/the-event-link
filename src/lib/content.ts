import {
  Blocks, ClipboardList, Globe, LayoutDashboard, LifeBuoy, Lightbulb, Link2, MailOpen, MessagesSquare, QrCode, Ruler, SlidersHorizontal, Users,
} from "lucide-react";

export const services = [
  { slug: "event-websites", icon: Globe, title: "Event Websites", short: "One home for your event's story, schedule and details.", text: "A website designed for your event, on every screen your guests use.", features: ["Your own branding and content", "Schedules and programme pages", "Venue, travel and gallery pages"] },
  { slug: "digital-invitations", icon: MailOpen, title: "Digital Invitations", short: "Personal invitations that lead straight to a reply.", text: "Invitations that feel personal, arrive instantly and connect to your guest list.", features: ["Designs made for your event", "Personal links for guests or households", "Replies recorded as they arrive"] },
  { slug: "registration", icon: ClipboardList, title: "Registration and RSVP", short: "Forms that ask only what your event needs.", text: "Collect the right details from the right people without a long, one-size-fits-all form.", features: ["Your own questions", "Different paths for different attendees", "Limits, deadlines and approvals"] },
  { slug: "guest-management", icon: Users, title: "Guest Management", short: "One reliable list for your whole team.", text: "Keep every guest, group and special request in one place, with access for the people who need it.", features: ["Guest groups and categories", "Seating and dietary notes", "Export whenever you need it"] },
  { slug: "check-in", icon: QrCode, title: "QR Code Check-in", short: "Scan guests in and see arrivals as they happen.", text: "Give each guest a QR code and let your door team check them in from a phone.", features: ["A unique code for each guest", "Phone-based scanning", "Attendance tracking and reports"] },
  { slug: "management-systems", icon: LayoutDashboard, title: "Event Management Systems", short: "Dashboards and portals that keep organizers in control.", text: "Bring the moving parts of a larger event into one system built around how your team works.", features: ["Organizer dashboards", "Speaker and exhibitor portals", "Conference and summit platforms"] },
  { slug: "interactive", icon: MessagesSquare, title: "Interactive Event Experiences", short: "Polls, feedback and moments guests can join.", text: "Give guests a way to take part during the event, and hear from them afterwards.", features: ["Live polls and surveys", "Feedback forms", "Digital certificates"] },
  { slug: "custom", icon: Blocks, title: "Custom Applications and Integrations", short: "Built for the requirement nobody else covers.", text: "When a standard tool can't do it, we scope and build what your event requires.", features: ["Custom event applications", "Workflow automation and integrations", "White-label solutions for agencies"] },
];

export const eventTypes = [
  { slug: "weddings", title: "Weddings and private celebrations", text: "Send each household a personal invitation, collect replies and keep the guest list private.", needs: ["Personal invitation links", "RSVPs, plus-ones and dietary notes", "Guest-only check-in"] },
  { slug: "conferences", title: "Conferences and summits", text: "Bring registration, speakers, sessions and attendance together in one platform.", needs: ["Registration by attendee type", "Speaker and programme pages", "Session attendance and certificates"] },
  { slug: "corporate", title: "Corporate events", text: "Give staff, clients and partners a polished experience, and give your team a clear record.", needs: ["Branded registration", "Approvals and guest categories", "Attendance reports"] },
  { slug: "exhibitions", title: "Exhibitions and trade shows", text: "Help visitors find the right stand, and give exhibitors a place to manage their details.", needs: ["Exhibitor portal and directory", "Visitor registration", "Entry scanning"] },
  { slug: "festivals", title: "Festivals and entertainment events", text: "Put the line-up, tickets and entry details on the one device everyone brings.", needs: ["Mobile line-up and schedule", "QR entry", "Live updates and feedback"] },
  { slug: "education", title: "Educational and nonprofit events", text: "Make registration simple for participants and record-keeping lighter for a small team.", needs: ["Participant registration", "Abstract or form submissions", "Digital certificates"] },
];

/** `study` and `demo` appear once a concept has been built in full. */
export const concepts: { slug: "wedding" | "conference" | "check-in" | "dashboard" | "mobile"; title: string; category: string; text: string; features: string[]; study?: string; demo?: string }[] = [
  { slug: "wedding", title: "The Ever After", category: "Wedding", text: "A destination wedding told as a series of postcards, with a 3D invitation for guests and a full workspace for the planner.", features: ["Personal invitations", "Household replies", "Seating, messages and door list"], study: "/work/the-ever-after", demo: "/ever-after/i/THR2V8NCPK?envelope" },
  { slug: "conference", title: "Nexus Summit", category: "Conference and summit", text: "A three-day London summit in one platform. When a session moves, everyone who saved it knows where to go.", features: ["Six kinds of registration", "A programme that keeps up", "Portals for attendees, speakers and partners"], study: "/work/nexus-summit", demo: "/nexus" },
  { slug: "check-in", title: "EntryPoint", category: "Check-in and access", text: "Door check-in for a 2,000-guest awards evening in Lagos. It gives one clear answer per scan, and keeps working when the venue's internet doesn't.", features: ["Six answers, each with a next step", "Doors that work without signal", "Live arrivals for the organizer"], study: "/work/entrypoint", demo: "/entrypoint/door?show=nominee" },
  { slug: "dashboard", title: "Control Room", category: "Event operations", text: "One place to run a three-day festival in Dubai. It shows each person what needs them today, and shows the director where a problem would spread.", features: ["Alerts that say what to do", "A what-if tool for late deliveries and cancellations", "A 3D map of the site, zone by zone"], study: "/work/control-room", demo: "/control-room" },
  { slug: "mobile", title: "Beyond the Venue", category: "Immersive online exhibition", text: "A design exhibition with no building. Visitors walk through six rooms in 3D, turn each object round and write to its maker.", features: ["Six rooms to walk through in 3D", "Objects to turn, recolour and switch on", "The same exhibition as a list, for any device"], study: "/work/beyond-the-venue", demo: "/beyond/explore?exhibit=tide" },
];

export const steps = [
  { title: "Discover", text: "We learn about your event, your objectives and the digital experience you want to create.", you: "Share your goals, guest numbers, dates and budget.", get: "A clear view of what to build, and whether we're the right fit." },
  { title: "Design", text: "We map out the experience, structure the features and create a solution tailored to your requirements.", you: "Review the designs and approve the scope.", get: "A design, a written scope and a fixed quote." },
  { title: "Develop", text: "We build, integrate and test the required digital tools to ensure everything works as expected.", you: "Supply content and try the working version.", get: "A private preview tested on phones and computers." },
  { title: "Launch and Support", text: "We deploy your solution and provide the agreed support to help your event run smoothly.", you: "Share the link and prepare your team.", get: "A live solution, training and the support we agreed." },
];

export const benefits = [
  { icon: Ruler, title: "Tailored Solutions", text: "Built around your event's actual needs." },
  { icon: Link2, title: "Connected Experiences", text: "Digital tools designed to work together." },
  { icon: Lightbulb, title: "Practical Innovation", text: "Technology that solves real event challenges." },
  { icon: SlidersHorizontal, title: "Flexible Delivery", text: "From individual services to complete platforms." },
  { icon: LifeBuoy, title: "Reliable Support", text: "Assistance throughout the agreed project lifecycle." },
];

export const faqs = [
  ["What does The Event Link do?", "We design and build digital tools for events: websites, invitations, registration, guest management, check-in and custom applications. We're the technology partner behind the event. We don't plan the event itself."],
  ["What types of events do you work with?", "Weddings and private celebrations, conferences, corporate events, exhibitions, festivals, and educational or nonprofit events. If yours isn't listed, tell us about it."],
  ["Can you build a completely custom event platform?", "Yes. Custom platforms begin with a paid discovery stage, where we agree the features, users and limits. You then receive a fixed quote before development starts."],
  ["Can I request only one service, such as digital invitations or QR check-in?", "Yes. You can start with one service and add others later if you need them."],
  ["Can you improve or integrate with an existing event platform?", "Often, yes. It depends on the access and connections that platform allows, so we check that first and tell you what is possible."],
  ["How much do your services cost?", "Event sites currently range from $150 to $450, and registration with check-in from $500 to $1,500. Custom builds start at $1,500. Your quote depends on the features, guest numbers and support you need."],
  ["How long does a typical project take?", "It depends on the scope and how quickly content and feedback arrive. A single invitation takes far less time than a conference platform. Your proposal will include dates, and we'll tell you early if your event date is too close."],
  ["Do you work with international clients?", "Yes. We work remotely with clients in different countries, including the US, UK and Canada. Quotes are in US dollars."],
  ["Do you provide support after deployment?", "Yes. The support period, hours and contact method are agreed in your proposal, including any cover you need on the event day."],
];
