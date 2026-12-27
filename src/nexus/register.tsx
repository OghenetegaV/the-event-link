"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { blank, check, companyByCode, count, find, register, taken, team, type Form } from "./logic";
import { dayIds, days, help, themes, typeIds, types, type Day, type PersonType, type ThemeId } from "./model";
import { as, attempt, setDevice, update, useDevice, useOnline, useReady, useSummit } from "./store";
import { Field, tint, useMe } from "./ui";

const countries = ["", "Brazil", "Canada", "Denmark", "France", "Germany", "Ghana", "India", "Ireland", "Japan", "Kenya", "Netherlands", "Nigeria", "Portugal", "South Africa", "Spain", "United Kingdom", "United States", "Somewhere else"];

export function Register() {
  const ready = useReady();
  if (!ready) return <div className="page min-h-[60vh] pb-24" />;
  return <Journey />;
}
function Journey() {
  const s = useSummit(), device = useDevice(), me = useMe(), online = useOnline(), router = useRouter();
  const [form, setForm] = useState<Form>(() => {
    const wanted = new URLSearchParams(location.search).get("as") as PersonType | null;
    const draft = { ...blank("general"), ...(device.draft as Partial<Form> | null) };
    return { ...draft, type: wanted && typeIds.includes(wanted) ? wanted : typeIds.includes(draft.type) ? draft.type : "general" };
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [exists, setExists] = useState(false);
  const [refused, setRefused] = useState("");
  const [another, setAnother] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  // Anything typed is kept, so a phone call or a dead battery doesn't cost a guest their answers.
  const sent = useRef(false);
  useEffect(() => { const t = setTimeout(() => { if (!sent.current) setDevice({ draft: form }); }, 400); return () => clearTimeout(t); }, [form]);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); setExists(false); setRefused(""); };
  const text = (k: "name" | "email" | "org" | "role" | "access" | "code" | "reason" | "link") => ({ id: `f-${k}`, value: form[k], error: errors[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value) });
  const type = form.type, rule = s.rules[type], left = Math.max(0, s.places[type] - taken(s, type));
  const staff = type === "sponsor" || type === "exhibitor";
  const firm = staff && form.code ? companyByCode(s, form.code) : undefined;
  const picks = device.saved.map((id) => find(s, id)).filter((x) => x && !x.cancelled);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const wrong = check(s, form);
    setErrors(wrong);
    setExists(false);
    if (Object.keys(wrong).length) { requestAnimationFrame(() => summary.current?.focus()); return; }
    if (!online) return setRefused("You're offline, so this hasn't been sent. Your answers are saved on this device. Try again when you're connected.");
    const r = attempt((x) => register(x, as("Website"), form, device.saved));
    if (r.ok) { sent.current = true; setDevice({ me: r.person.id, saved: [], draft: null, welcome: r.person.id }); router.push("/nexus/me"); return; }
    if ("exists" in r && r.exists) { if (r.state) { const next = r.state; update(() => next); } setExists(true); requestAnimationFrame(() => summary.current?.focus()); return; }
    setRefused(`${r.why}.`);
  }

  if (me && !another)
    return <div className="page pb-28"><div className="panel max-w-2xl p-7 sm:p-10"><h2 className="h2">You&apos;re already registered, {me.name.split(" ")[0]}</h2><p className="mt-4 text-lg">Your schedule and your pass are in My summit.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/nexus/me" className="btn">Open My summit</Link><button type="button" className="btn quiet" onClick={() => { setAnother(true); setForm(blank("general")); }}>Register somebody else</button></div></div></div>;
  if (!s.open) return <div className="page pb-28"><p className="max-w-xl text-lg">Registration has closed. If you think you should have a place, call the help desk on {help.phone}.</p></div>;

  const wrong = Object.entries(errors).filter(([, v]) => v) as [string, string][];
  return (
    <form noValidate onSubmit={submit} className="page grid gap-12 pb-28 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-20">
      <fieldset>
        <legend className="h3 mb-4">How are you coming?</legend>
        <div className="grid gap-2">
          {typeIds.map((t) => <label key={t} className="choice"><input type="radio" name="type" checked={type === t} onChange={() => { set("type", t); setErrors({}); }} /><span><span className="block font-semibold leading-snug">{types[t].name}</span><span className="block text-sm leading-snug muted">{types[t].who}</span></span></label>)}
        </div>
      </fieldset>
      <div className="max-w-2xl">
        <div ref={summary} tabIndex={-1}>
          {wrong.length > 0 && <div role="alert" className="mb-8 rounded-lg border-2 border-[#ff9db0] p-5"><p className="font-semibold">{wrong.length === 1 ? "One thing needs fixing" : `${wrong.length} things need fixing`} before we can send this</p><ul className="mt-2 list-disc pl-5">{wrong.map(([k, v]) => <li key={k}><a href={`#f-${k}`} onClick={(e) => { e.preventDefault(); document.getElementById(`f-${k}`)?.focus(); }} className="underline">{v}</a></li>)}</ul></div>}
          {exists && <div role="alert" className="mb-8 rounded-lg border border-frost p-5"><p className="font-semibold">Check your email</p><p className="mt-1">If that address is already registered, we&apos;ve just sent it a link to the registration it has. We won&apos;t make a second one, so your schedule stays in one place.</p></div>}
        </div>
        <h2 className="h2">{types[type].name}</h2>
        <p className="mt-3 muted">
          {rule === "approval" ? "A person reads every request, and you'll hear either way. We aim to answer within two working days." : rule === "code" ? types[type].how + "." : left ? "It's free, and you're confirmed straight away." : "Every place is taken. Register anyway to join the waiting list, and a freed place goes to whoever has waited longest."}
          {rule === "open" && left > 0 && left <= 50 && <strong className="text-frost"> {count(left, "place")} left.</strong>}
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {(rule === "code" || type === "vip" || staff || type === "speaker") && (
            <div className="sm:col-span-2"><Field label={type === "vip" ? "Invitation code" : type === "speaker" ? "Speaker code" : "Company code"} optional={type === "vip"} autoComplete="off" autoCapitalize="characters" {...text("code")} />
              {firm && firm.kind === type && <p role="status" className="mt-1.5 text-sm">You&apos;re joining <strong>{firm.name}</strong>. {team(s, firm.id).length} of its {firm.places} places are used.</p>}</div>
          )}
          <Field label="Full name" hint="As you'd like it on your badge" autoComplete="name" className="sm:col-span-2" {...text("name")} />
          <Field label="Email" hint="We send your pass here" type="email" autoComplete="email" className="sm:col-span-2" {...text("email")} />
          {!staff && <Field label={type === "media" ? "Outlet" : "Organization"} autoComplete="organization" {...text("org")} />}
          <Field label="What you do" optional autoComplete="organization-title" {...text("role")} />
          <Field label="Country" optional options={countries.map((c) => [c, c || "Choose a country"] as [string, string])} id="f-country" value={form.country} onChange={(e) => set("country", e.target.value)} />
          {type === "media" && <><Field label="What you plan to cover" area className="sm:col-span-2" {...text("reason")} /><Field label="A link to recent work" type="url" inputMode="url" className="sm:col-span-2" {...text("link")} /></>}
          {type === "vip" && <Field label="Who invited you, or why you'd like to come" hint="You can leave this out if you have a code" area className="sm:col-span-2" {...text("reason")} />}
        </div>
        <fieldset className="mt-9" aria-describedby={errors.days ? "days-e" : undefined}><legend className="font-semibold">Which days?</legend><div className="mt-2 grid gap-2 sm:grid-cols-3">{dayIds.map((d) => <label key={d} className="choice"><input id={d === 1 ? "f-days" : undefined} type="checkbox" checked={form.days.includes(d)} onChange={() => set("days", (form.days.includes(d) ? form.days.filter((x) => x !== d) : [...form.days, d]) as Day[])} />{days[d].short} October</label>)}</div>{errors.days && <p id="days-e" className="error mt-1.5">{errors.days}</p>}</fieldset>
        <fieldset className="mt-9"><legend className="font-semibold">What are you most interested in? <span className="font-normal muted">(optional)</span></legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{(Object.keys(themes) as ThemeId[]).map((t) => <label key={t} className="choice"><input type="checkbox" checked={form.interests.includes(t)} onChange={() => set("interests", form.interests.includes(t) ? form.interests.filter((x) => x !== t) : [...form.interests, t])} /><span className="key" style={tint(t)}>{themes[t].name}</span></label>)}</div></fieldset>
        <Field label="Anything that would make the summit easier for you?" hint="Access, food, medicine or a quiet place. Only the access team sees this." optional area className="mt-9" {...text("access")} />
        {picks.length > 0 && <div className="panel mt-9 p-5"><p className="font-semibold">Coming with you: {count(picks.length, "saved session")}</p><ul className="mt-1 muted">{picks.slice(0, 5).map((x) => <li key={x!.id}>{x!.title}</li>)}{picks.length > 5 && <li>and {picks.length - 5} more</li>}</ul></div>}
        {refused && <p role="alert" className="error mt-8">{refused}</p>}
        {!online && !refused && <p role="status" className="mt-8">You&apos;re offline. Keep going, and send this when you&apos;re connected.</p>}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3"><button type="submit" className="btn">{rule === "approval" && !(type === "vip" && form.code) ? "Send my request" : left || rule === "code" ? "Register" : "Join the waiting list"}</button><Link href="/nexus/me" className="link inline-flex min-h-11 items-center">I&apos;m already registered</Link></div>
        <p className="mt-5 text-sm muted">We use your details only to run the summit, and delete them 90 days after it ends.</p>
      </div>
    </form>
  );
}
