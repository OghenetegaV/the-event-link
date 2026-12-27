"use client";
import Link from "next/link";
import { useState } from "react";
import { download, when } from "./format";
import { CompanyLogo } from "./home";
import { cancelPlace, companyByCode, count, csv, interest, message, personById, scanLead, speakerByCode, team, updateCompany, updateSpeaker } from "./logic";
import { days, halls, help, type Company, type Speaker, type Task } from "./model";
import { as, attempt, setDevice, update, useDevice, useOnline, useReady, useSummit } from "./store";
import { ChangeNote, Face, Field, PageTop, shrink, tint } from "./ui";
import { FlatPlan } from "./venue-explorer";

function CodeDoor({ title, text, label, onCode }: { title: string; text: string; label: string; onCode: (code: string) => boolean }) {
  const [code, setCode] = useState(""), [wrong, setWrong] = useState("");
  return (
    <><PageTop title={title}><p>{text}</p></PageTop>
      <form noValidate className="page max-w-xl! pb-28 sm:ml-0" onSubmit={(e) => { e.preventDefault(); if (!onCode(code)) setWrong(code.trim() ? "We don't recognize that code. Check your letter, or call the help desk" : "Type your code"); }}>
        <Field label={label} autoComplete="off" autoCapitalize="characters" value={code} error={wrong} onChange={(e) => { setCode(e.target.value); setWrong(""); }} />
        <button className="btn mt-4">Continue</button>
        <p className="mt-7 muted">Can&apos;t find it? Call the help desk on {help.phone}.</p>
      </form></>
  );
}
const Offline = () => (useOnline() ? null : <p role="status" className="mb-6 rounded-md border border-(--line-strong) px-4 py-3">You&apos;re offline. You can read everything here, but changes can&apos;t be sent until you&apos;re connected.</p>);

/* ---------- Speakers ---------- */

const jobs: Record<Task, [string, string]> = { bio: ["Biography", "Two or three sentences for the website"], headshot: ["Photo", "Shown on the website beside your sessions"], slides: ["Slides", "We load them the day before you speak"], needs: ["Stage needs", "Microphone, adapters, a chair, anything"] };

export function SpeakerPortal() {
  const ready = useReady(), s = useSummit(), { speaker } = useDevice();
  if (!ready) return <div className="min-h-[70vh]" />;
  const p = s.speakers.find((x) => x.id === speaker);
  return p ? <SpeakerDesk key={p.id} p={p} /> : <CodeDoor title="Speaker portal" text="Everything for your session in one place. Your code is in your speaker letter." label="Speaker code" onCode={(c) => { const x = speakerByCode(s, c); if (x) setDevice({ speaker: x.id }); return !!x; }} />;
}
function SpeakerDesk({ p }: { p: Speaker }) {
  const s = useSummit(), online = useOnline();
  const [bio, setBio] = useState(p.bio), [needs, setNeeds] = useState(p.needs ?? ""), [text, setText] = useState("");
  const [said, setSaid] = useState<Partial<Record<Task | "chat", string>>>({});
  const mine = s.sessions.filter((x) => x.speakers.includes(p.id));
  const left = (Object.keys(jobs) as Task[]).filter((t) => !p.done.includes(t));
  const n = interest(s);
  const save = (patch: Partial<Speaker>, task: Task) => { if (!online) return setSaid({ ...said, [task]: "You're offline, so this hasn't been sent." }); update((x) => updateSpeaker(x, as(p.name), p.id, patch, task)); setSaid({ ...said, [task]: "Saved." }); };
  const news = s.changes.filter((c) => mine.some((x) => x.id === c.session) || c.before.speakers.includes(p.id)).toReversed();
  return (
    <div className="page pb-28 pt-10">
      <Offline />
      <div className="flex flex-wrap items-center gap-6"><div className="w-24"><Face who={p} sizes="96px" /></div><div><h1 className="h2">{p.name}</h1><p className="mt-1 muted">{left.length ? `Still to send: ${left.map((t) => jobs[t][0].toLowerCase()).join(", ")}` : "We have everything we need from you. Thank you."}</p></div><button type="button" className="link min-h-11 sm:ml-auto" onClick={() => setDevice({ speaker: "" })}>Sign out</button></div>
      <h2 className="sr-only">Your sessions</h2>
      <ul className="mt-9 grid gap-4 md:grid-cols-2">{mine.map((x) => <li key={x.id} className="lit p-6 sm:p-7" style={tint(x.theme)}><p className="time text-3xl">{x.start} <span className="muted">to</span> {x.end}</p><p>{days[x.day].long}, <strong>{halls[x.hall].name}</strong>{x.cancelled && ". Cancelled"}</p><h3 className="h3 mt-4"><Link href={`/nexus/programme/${x.id}`} className="hover:underline">{x.title}</Link></h3><p className="mt-1 muted">{count(n[x.id] ?? 0, "person has", "people have")} saved it. {halls[x.hall].seats} seats.</p></li>)}{!mine.length && <li>You&apos;re not on the programme at the moment. Send us a message below.</li>}</ul>
      {news.length > 0 && <section className="mt-8" aria-labelledby="sp-news"><h2 id="sp-news" className="h3 mb-3">Changes to your sessions</h2><ul className="border-b border-edge">{news.map((c) => <li key={c.id} className="grid gap-x-6 border-t border-edge py-4 sm:grid-cols-[8rem_1fr]"><p className="time muted">{when(c.at)}</p><div><p>{s.sessions.find((x) => x.id === c.session)?.title}</p><ChangeNote id={c.id} /></div></li>)}</ul></section>}

      <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section aria-labelledby="todo">
          <h2 id="todo" className="h2">What we need from you</h2>
          <div className="mt-5 border-b border-edge">
            <Job p={p} task="headshot" said={said.headshot}><label className="btn quiet small has-focus-visible:outline-2 has-focus-visible:outline-white">{p.done.includes("headshot") ? "Choose another photo" : "Choose a photo"}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { save({ photo: await shrink(f, 480) }, "headshot"); } catch (x) { setSaid({ ...said, headshot: `${(x as Error).message}.` }); } }} /></label>{p.done.includes("headshot") && <button type="button" className="link ml-4 min-h-11" onClick={() => update((x) => { const y = updateSpeaker(x, as(p.name), p.id, { photo: undefined }); return { ...y, speakers: y.speakers.map((z) => (z.id === p.id ? { ...z, done: z.done.filter((t) => t !== "headshot") } : z)) }; })}>Remove it</button>}<p className="mt-2 text-sm muted">We crop it square.</p></Job>
            <Job p={p} task="slides" said={said.slides}><p className="mb-3">{p.slidesName ? <>We have <strong className="break-all">{p.slidesName}</strong>.</> : "PDF, PowerPoint or Keynote, up to 100 MB."}</p><label className="btn quiet small has-focus-visible:outline-2 has-focus-visible:outline-white">{p.slidesName ? "Send a newer version" : "Choose your slides"}<input type="file" accept=".pdf,.ppt,.pptx,.key" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!/\.(pdf|pptx?|key)$/i.test(f.name)) return setSaid({ ...said, slides: "That isn't a PDF, PowerPoint or Keynote file." }); if (f.size > 100e6) return setSaid({ ...said, slides: "That file is over 100 MB. Try exporting it as a PDF." }); save({ slidesName: f.name }, "slides"); }} /></label></Job>
            <Job p={p} task="bio" said={said.bio}><form onSubmit={(e) => { e.preventDefault(); if (bio.trim().length < 20) return setSaid({ ...said, bio: "Write at least a sentence, so people know who you are." }); save({ bio: bio.trim() }, "bio"); }}><Field label="Your biography" area maxLength={320} value={bio} onChange={(e) => { setBio(e.target.value); setSaid({ ...said, bio: "" }); }} hint={`${320 - bio.length} characters left`} /><button className="btn small mt-3">Save</button></form></Job>
            <Job p={p} task="needs" said={said.needs}><form onSubmit={(e) => { e.preventDefault(); save({ needs: needs.trim() }, "needs"); }}><Field label="Your stage needs" area value={needs} onChange={(e) => { setNeeds(e.target.value); setSaid({ ...said, needs: "" }); }} /><button className="btn small mt-3">Save</button></form></Job>
          </div>
        </section>
        <div className="grid content-start gap-12">
          <section aria-labelledby="chat"><h2 id="chat" className="h2">Messages</h2>
            <ul className="mt-4 grid max-h-96 gap-3 overflow-y-auto" tabIndex={0} aria-label="Messages with the programme team">{p.notes.map((m, i) => <li key={i} className={`max-w-[88%] rounded-lg p-4 ${m.from === p.name ? "ml-auto bg-frost text-night" : "bg-slab"}`}><p>{m.text}</p><p className="mt-1 text-sm opacity-80">{m.from}, {when(m.at)}</p></li>)}{!p.notes.length && <li className="muted">Nothing yet. Ask us anything.</li>}</ul>
            <form className="mt-4" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; if (!online) return setSaid({ ...said, chat: "You're offline. Your message is still here, so send it when you're connected." }); update((x) => message(x, as(p.name), p.id, text)); setText(""); setSaid({ ...said, chat: "Sent." }); }}><Field label="Write to the programme team" area value={text} onChange={(e) => { setText(e.target.value); setSaid({ ...said, chat: "" }); }} /><button className="btn small mt-3">Send</button><span role="status" className="ml-3">{said.chat}</span></form>
          </section>
          <section aria-labelledby="trip"><h2 id="trip" className="h2">Your trip</h2><dl className="mt-4 grid gap-4"><div><dt className="muted">You arrive</dt><dd className="font-semibold">{new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(p.arrives))}</dd></div><div><dt className="muted">Staying</dt><dd className="font-semibold">{p.stay}</dd></div><div><dt className="muted">On the day</dt><dd>Come to the Speakers&apos; room upstairs 45 minutes before you start. Someone will walk you to the stage.</dd></div></dl></section>
          <section aria-labelledby="brief"><h2 id="brief" className="h2">Speaker briefing</h2><div className="mt-4 border-b border-edge">{[["On stage", "There's a timer at your feet. It turns yellow with five minutes left and red when you should stop. Leave ten minutes for questions."], ["Your slides", "Use text of 28 points or larger. Describe any picture that matters, because some people are listening to captions or can't see the screen."], ["If you can't make it", `Tell us as soon as you know, here or on ${help.phone}. There's no blame. The earlier we know, the more people we can tell.`]].map(([a, b]) => <details key={a} className="border-t border-edge"><summary className="min-h-12 cursor-pointer py-3 font-semibold">{a}</summary><p className="pb-4 muted">{b}</p></details>)}</div></section>
        </div>
      </div>
    </div>
  );
}
function Job({ p, task, said, children }: { p: Speaker; task: Task; said?: string; children: React.ReactNode }) {
  const done = p.done.includes(task);
  // Starts open if there's something to do, and doesn't snap shut the moment it's done.
  const [start] = useState(!done);
  return <details className="border-t border-edge" open={start || undefined}><summary className="flex min-h-14 cursor-pointer flex-wrap items-center justify-between gap-3 py-4"><span><span className="block font-semibold">{jobs[task][0]}</span><span className="text-sm muted">{jobs[task][1]}</span></span><span className={`tag ${done ? "soft" : ""}`}>{done ? "Received" : "Needed"}</span></summary><div className="pb-6">{children}<p role="status" className="mt-2">{said}</p></div></details>;
}

/* ---------- Sponsors and exhibitors ---------- */

export function PartnerPortal() {
  const ready = useReady(), s = useSummit(), { company } = useDevice();
  if (!ready) return <div className="min-h-[70vh]" />;
  const c = s.companies.find((x) => x.id === company);
  return c ? <PartnerDesk key={c.id} c={c} /> : <CodeDoor title="Partner portal" text="For sponsors and exhibitors: your profile, your team, your stand and the people you meet." label="Company code" onCode={(v) => { const x = companyByCode(s, v); if (x) setDevice({ company: x.id }); return !!x; }} />;
}
function PartnerDesk({ c }: { c: Company }) {
  const s = useSummit(), online = useOnline();
  const [form, setForm] = useState({ line: c.line, about: c.about });
  const [said, setSaid] = useState(""), [logoSaid, setLogoSaid] = useState(""), [remove, setRemove] = useState("");
  const crew = team(s, c.id), free = c.places - crew.length;
  return (
    <div className="page pb-28 pt-10">
      <Offline />
      <div className="lit flex flex-wrap items-end justify-between gap-4 p-7 sm:p-10" style={tint(c.theme)}><div><p className="eyebrow key text-frost!">{c.kind === "sponsor" ? `${c.tier} sponsor` : `Stand ${c.stand}`}</p><h1 className="h1 mt-2 text-[clamp(2.2rem,6vw,4.6rem)]!">{c.name}</h1></div><button type="button" className="link min-h-11" onClick={() => setDevice({ company: "" })}>Sign out</button></div>
      <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-20">
        {c.kind === "exhibitor" && <Leads c={c} />}
        <section aria-labelledby="crew"><h2 id="crew" className="h2">{c.kind === "sponsor" ? "Your guests" : "Your team"}</h2>
          <p className="mt-3">{crew.length} of {c.places} places used.{free <= 0 && " Remove someone to free a place, or ask us for more on the help line."}</p>
          <div className="mt-3 h-2 max-w-md overflow-hidden rounded-full bg-edge" aria-hidden="true"><div className="h-full bg-white" style={{ width: `${Math.min(100, (crew.length / c.places) * 100)}%` }} /></div>
          <p className="mt-5">Share this code. They choose “{c.kind === "sponsor" ? "Sponsor guest" : "Exhibitor"}” when they <Link href={`/nexus/register?as=${c.kind}`} className="link">register</Link>.</p><p className="time mt-1 text-3xl">{c.code}</p>
          <ul className="mt-5 max-h-96 overflow-y-auto border-b border-edge" tabIndex={0} aria-label="People registered">{crew.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-edge py-2.5"><span><span className="font-semibold">{p.name}</span> <span className="text-sm muted">{p.role}</span></span>{remove === p.id ? <span className="flex gap-2"><button type="button" className="btn small" onClick={() => { update((x) => cancelPlace(x, as(c.name), p.id)); setRemove(""); }}>Remove</button><button type="button" className="btn quiet small" onClick={() => setRemove("")}>Keep</button></span> : <button type="button" disabled={!online} className="link min-h-11 text-sm" onClick={() => setRemove(p.id)}>Remove<span className="sr-only"> {p.name}</span></button>}</li>)}{!crew.length && <li className="border-t border-edge py-3 muted">Nobody has registered yet.</li>}</ul>
        </section>
        <section aria-labelledby="profile"><h2 id="profile" className="h2">Your profile</h2><p className="mt-3 muted">This is what people see on the <Link href={`/nexus/partners#${c.id}`} className="link text-frost">Partners page</Link>.</p>
          <form className="mt-5 grid gap-5" onSubmit={(e) => { e.preventDefault(); if (!form.line.trim() || !form.about.trim()) return setSaid("Fill in both lines first."); if (!online) return setSaid("You're offline, so this hasn't been sent. It's still here."); update((x) => updateCompany(x, as(c.name), c.id, { line: form.line.trim(), about: form.about.trim() })); setSaid("Saved. The Partners page is up to date."); }}>
            <Field label="In a few words" maxLength={40} value={form.line} onChange={(e) => { setForm({ ...form, line: e.target.value }); setSaid(""); }} />
            <Field label="What you do" area maxLength={160} value={form.about} onChange={(e) => { setForm({ ...form, about: e.target.value }); setSaid(""); }} />
            <div><button className="btn small">Save</button><span role="status" className="ml-3">{said}</span></div>
          </form>
          <div className="mt-8 flex flex-wrap items-center gap-4">{c.logo && <CompanyLogo src={c.logo} name={`${c.name} logo`} />}<label className="btn quiet small has-focus-visible:outline-2 has-focus-visible:outline-white">{c.logo ? "Change logo" : "Add your logo"}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const logo = await shrink(f, 400, false); update((x) => updateCompany(x, as(c.name), c.id, { logo })); setLogoSaid("Logo added."); } catch (x) { setLogoSaid(`${(x as Error).message}.`); } }} /></label>
            <label className="btn quiet small has-focus-visible:outline-2 has-focus-visible:outline-white">{c.brochure ? "Change brochure" : "Add a brochure"}<input type="file" accept=".pdf" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!/\.pdf$/i.test(f.name)) return setLogoSaid("Brochures need to be PDFs."); update((x) => updateCompany(x, as(c.name), c.id, { brochure: f.name })); setLogoSaid("Brochure added."); }} /></label></div>
          {c.brochure && <p className="mt-2 break-all muted">{c.brochure}</p>}<p role="status" className="mt-2">{logoSaid}</p>
        </section>
        {c.stand && <section aria-labelledby="stand"><h2 id="stand" className="h2">Stand {c.stand}</h2><div className="panel my-5 p-3"><FlatPlan level={0} spots={[]} on={[]} chosen="expo" stand={c.stand} /></div><h3 className="font-semibold">Setting up</h3><p>{c.setup}</p><h3 className="mt-4 font-semibold">What&apos;s there</h3><p>A table, two stools, two sockets and wired internet. Tell us by 1 October if you need more power.</p><h3 className="mt-4 font-semibold">Packing up</h3><p>Thursday 14 October, from 17:00. Please don&apos;t start before the closing session ends.</p></section>}
        <section aria-labelledby="notices"><h2 id="notices" className="h2">Announcements</h2><ul className="mt-4 border-b border-edge">{s.notices.map((x) => <li key={x.id} className="border-t border-edge py-4"><p className="font-semibold">{x.title}</p><p>{x.text}</p><p className="text-sm muted">{when(x.at)}</p></li>)}</ul></section>
      </div>
    </div>
  );
}
function Leads({ c }: { c: Company }) {
  const s = useSummit(), online = useOnline();
  const [code, setCode] = useState(""), [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const setNote = (person: string, note: string) => update((x) => ({ ...x, companies: x.companies.map((y) => (y.id === c.id ? { ...y, leads: y.leads.map((l) => (l.person === person ? { ...l, note } : l)) } : y)) }));
  const rows = c.leads.flatMap((l) => { const p = personById(s, l.person); return p ? [{ ...l, p }] : []; });
  return (
    <section aria-labelledby="leads"><h2 id="leads" className="h2">People you&apos;ve met</h2><p className="mt-3 muted">Type the code under the QR code on a visitor&apos;s pass. We only give you their details if they&apos;ve said yes.</p>
      <form noValidate className="mt-5" onSubmit={(e) => { e.preventDefault(); if (!online) return setSaid({ ok: false, text: "You're offline, so we can't check their permission. Write the code down and add it later." }); const r = attempt((x) => scanLead(x, as(c.name), c.id, code)); setSaid(r.ok ? { ok: true, text: `${r.person.name} added.` } : { ok: false, text: `${r.why}.` }); if (r.ok) setCode(""); }}>
        <div className="flex items-end gap-3"><Field className="grow" label="Pass code" autoComplete="off" autoCapitalize="characters" value={code} onChange={(e) => { setCode(e.target.value); setSaid(null); }} /><button className="btn">Add</button></div>
        <p role="status" className={`mt-2 ${said && !said.ok ? "error" : ""}`}>{said?.text}</p>
      </form>
      {rows.length > 0 && <><ul className="mt-5 border-b border-edge">{rows.map(({ p, note, at }) => <li key={p.id} className="border-t border-edge py-4"><p className="font-semibold">{p.name}</p><p className="muted">{p.role}, {p.org}. {p.email}</p><p className="text-sm muted">{when(at)}</p><Field label="Your note" className="mt-2" defaultValue={note} onBlur={(e) => setNote(p.id, e.target.value.trim())} /></li>)}</ul>
        <button type="button" className="btn quiet small mt-5" onClick={() => download(`${c.id}-contacts.csv`, "text/csv", csv([["Name", "Role", "Organization", "Email", "Met", "Note"], ...rows.map(({ p, note, at }) => [p.name, p.role, p.org, p.email, when(at), note])]))}>Download as a spreadsheet</button></>}
    </section>
  );
}
