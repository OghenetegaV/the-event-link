"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { fullDate, longDay, when } from "./format";
import { allowance, checkDraft, dietOf, draftFor, list, sendReply, statusOf, type FieldError } from "./logic";
import { diets, planner, replyBy, stayName, stays, type Draft, type Guest, type GuestAnswer, type Invitation, type Reply } from "./model";
import { as, attempt, saveDraft, useDevice, useOnline, useReady, useWedding } from "./store";
import { NoInvitation, useInvitation } from "./invitation";

const titles = { who: "Who's coming?", food: "Food and comfort", travel: "Getting here", check: "One last look" };
type Step = keyof typeof titles;

export function ReplyScreen() {
  const found = useInvitation();
  const ready = useReady();
  const { repliesOpen } = useWedding();
  if (found.status !== "found") return <NoInvitation replaced={found.status === "replaced"} />;
  const { invitation } = found;
  if (!repliesOpen)
    return (
      <div className="page py-16"><h1 className="h1">Replies are closed</h1><p className="mt-5 max-w-xl text-lg">The caterers have their numbers. Call or text {planner.name} on {planner.phone}, and she&apos;ll change your answers for you.</p><Link href={`/ever-after/i/${invitation.code}`} className="btn mt-8">Back to your invitation</Link></div>
    );
  // The form starts from this device's saved answers, so it waits until they can be read.
  return <div className="page max-w-3xl! py-10 sm:py-16">{ready ? <ReplyForm key={invitation.id} invitation={invitation} /> : <p role="status">Opening your reply</p>}</div>;
}

/** One form for guests, and for Naledi when somebody replies by phone. */
export function ReplyForm({ invitation, byPlanner = false, onDone }: { invitation: Invitation; byPlanner?: boolean; onDone?: () => void }) {
  const state = useWedding();
  const online = useOnline();
  const saved = useDevice().drafts[invitation.id];
  const [start] = useState(() => (byPlanner ? undefined : saved));
  const [draft, setDraft] = useState<Draft>(() => start?.draft ?? draftFor(invitation));
  const [seen, setSeen] = useState<string | null>(() => (start ? start.seen : (invitation.reply?.at ?? null)));
  const [step, setStep] = useState<Step>("who");
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [conflict, setConflict] = useState<Reply | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [done, setDone] = useState<"sent" | "same" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const uid = useId();
  const id = (field: string) => `${uid}${field}`;

  const events = state.events.filter((e) => invitation.events.includes(e.id));
  const coming = invitation.guests.filter((g) => draft.guests[g.id].going?.length);
  const undecided = invitation.guests.some((g) => draft.guests[g.id].going === null);
  const steps: Step[] = coming.length || undecided ? ["who", "food", "travel", "check"] : ["who", "check"];
  const nameOf = (g: Guest) => g.name || draft.guests[g.id].name?.trim() || "Your guest";
  const error = (field: string) => errors.find((e) => e.field === field)?.message;

  function change(next: Draft) {
    setDraft(next);
    if (!byPlanner) saveDraft(invitation.id, { draft: next, seen });
    if (errors.length) setErrors((old) => old.filter((o) => checkDraft(invitation, next).some((n) => n.field === o.field)));
  }
  const answer = (g: Guest, patch: Partial<GuestAnswer>) => change({ ...draft, guests: { ...draft.guests, [g.id]: { ...draft.guests[g.id], ...patch } } });
  const travel = (patch: Partial<Draft["travel"]>) => change({ ...draft, travel: { ...draft.travel, ...patch } });

  useEffect(() => { if (moved.current) { heading.current?.focus(); heading.current?.scrollIntoView({ block: "center" }); } }, [step, done]);
  useEffect(() => { if (errors.length || conflict) summary.current?.focus(); }, [errors.length, conflict]);
  // The browser's Back button moves back a step instead of leaving the form.
  useEffect(() => {
    if (byPlanner) return;
    const back = () => { const s = location.hash.slice(1); moved.current = true; setStep(s in titles ? (s as Step) : "who"); };
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, [byPlanner]);

  function go(to: Step) {
    moved.current = true;
    setErrors([]);
    setStep(to);
    if (!byPlanner) history.pushState(history.state, "", `#${to}`);
  }
  function next() {
    const found = checkDraft(invitation, draft);
    if (found.length) return setErrors(found);
    go(steps[steps.indexOf(step) + 1]);
  }
  function send(over?: string) {
    if (!online && !byPlanner) return setWaiting(true);
    setWaiting(false);
    const adult = coming.find((g) => !g.child) ?? invitation.guests[0];
    const result = attempt((s) => sendReply(s, invitation.id, draft, over ?? seen, as(byPlanner ? planner.name : invitation.guests.length > 1 && !coming.length ? invitation.guests[0].name : nameOf(adult)), byPlanner));
    if (result.ok) {
      if (!byPlanner) saveDraft(invitation.id, null);
      moved.current = true;
      setConflict(null);
      setDone(result.changed ? "sent" : "same");
      if (byPlanner) onDone?.();
    } else if (result.reason === "errors") { setStep("who"); setErrors(result.errors); }
    else if (result.reason === "conflict") setConflict(result.latest);
  }

  if (done) {
    const yes = coming.length > 0;
    return (
      <div>
        <h1 ref={heading} tabIndex={-1} className="h1 outline-none">{done === "same" ? "Nothing has changed" : yes ? "Your reply is in the post" : "Thank you for telling us"}</h1>
        <p className="mt-6 max-w-xl text-lg">
          {done === "same" ? "Those are the same answers we already have, so we've kept your reply as it was." : yes ? `We've saved a place for ${list(coming.map(nameOf))}. You can change your answers until ${fullDate(replyBy)}.` : "We're sorry you can't be there. If your plans change before we close replies, your invitation still works."}
        </p>
        {done === "sent" && <p className="mt-3">In real use, a confirmation would go to the email address on your invitation. In this demo, you&apos;ll find it in the demo guide.</p>}
        <div className="mt-8 flex flex-wrap gap-4">
          {yes && <Link href={`/ever-after/i/${invitation.code}/pass`} className="btn">See your entry pass</Link>}
          <Link href={`/ever-after/i/${invitation.code}`} className="btn quiet">Back to your invitation</Link>
        </div>
        <p className="mt-12 border-t border-rule pt-6">Curious about the other side? <Link className="link" href="/ever-after/planner">See this reply in the planner&apos;s workspace</Link></p>
      </div>
    );
  }

  const Title = byPlanner ? "h3" : "h1";
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (step === "check") send(); else next(); }}>
      <p className="font-semibold text-bloom">Step {steps.indexOf(step) + 1} of {steps.length}</p>
      <Title ref={heading} tabIndex={-1} className={`${byPlanner ? "h3" : "h1"} mt-1 outline-none`}>{titles[step]}</Title>
      {!byPlanner && start && step === "who" && <p className="mt-4 text-moss">We kept the answers you started here. Nothing has been sent yet.</p>}

      {errors.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="mt-6 border-2 border-bloom bg-white p-5 outline-none">
          <p className="font-semibold">{errors.length === 1 ? "One thing is missing" : `${errors.length} things are missing`}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">{errors.map((e) => <li key={e.field + e.message}><a className="link" href={`#${id(e.field)}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(id(e.field))?.focus(); }}>{e.message}</a></li>)}</ul>
        </div>
      )}
      {conflict && (
        <div ref={summary} tabIndex={-1} role="alert" className="mt-6 border-2 border-bloom bg-white p-5 outline-none">
          <p className="font-semibold">Someone replied while you were filling this in</p>
          <p className="mt-2">{conflict.by} sent a reply on {when(conflict.at)}: {list(invitation.guests.filter((g) => conflict.guests[g.id]?.going?.length).map((g) => g.name || conflict.guests[g.id].name || "a guest")) || "nobody"} coming. Nothing of theirs has been overwritten.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn small" onClick={() => { setSeen(conflict.at); setDraft(draftFor({ ...invitation, reply: conflict })); saveDraft(invitation.id, null); setConflict(null); go("who"); }}>Start from their answers</button>
            <button type="button" className="btn small quiet" onClick={() => { setSeen(conflict.at); send(conflict.at); }}>Send mine instead</button>
          </div>
        </div>
      )}

      {step === "who" && (
        <div className="mt-6">
          <p>{allowance(invitation).replace(" If that's a problem, please talk to Naledi.", "")}</p>
          {invitation.guests.length > 2 && <button type="button" className="btn small quiet mt-4" onClick={() => change({ ...draft, guests: Object.fromEntries(invitation.guests.map((g) => [g.id, { ...draft.guests[g.id], going: [...invitation.events] }])) })}>Everyone can come</button>}
          {invitation.guests.map((g) => {
            const a = draft.guests[g.id], yes = !!a.going?.length, wrong = error(`going-${g.id}`);
            return (
              <fieldset key={g.id} className="mt-8 border-t border-rule pt-6" aria-describedby={wrong ? id(`e-${g.id}`) : undefined}>
                <legend className="h3 display float-left w-full pb-4">{g.companion ? "Are you bringing someone?" : invitation.guests.length === 1 ? `Can you come, ${g.name.split(" ")[0]}?` : g.name}</legend>
                <div className="clear-both grid gap-3 sm:grid-cols-2">
                  <label className="choice"><input type="radio" id={id(`going-${g.id}`)} name={id(g.id)} checked={yes} onChange={() => answer(g, { going: [...invitation.events] })} /><span>{g.companion ? "Yes, I'm bringing a guest" : invitation.guests.length === 1 ? "Yes, I'll be there" : "Coming"}</span></label>
                  <label className="choice"><input type="radio" name={id(g.id)} checked={a.going?.length === 0} onChange={() => answer(g, { going: [] })} /><span>{g.companion ? "No, just me" : invitation.guests.length === 1 ? "No, I can't come" : "Can't come"}</span></label>
                </div>
                {wrong && <p id={id(`e-${g.id}`)} className="error mt-2">{wrong}</p>}
                {g.companion && yes && (
                  <div className="mt-5">
                    <label htmlFor={id(`name-${g.id}`)} className="font-semibold">Your guest&apos;s full name</label>
                    <input id={id(`name-${g.id}`)} className="input mt-2" value={a.name ?? ""} maxLength={80} autoComplete="off" onChange={(e) => answer(g, { name: e.target.value })} aria-invalid={!!error(`name-${g.id}`)} aria-describedby={id(`n-${g.id}`)} />
                    <p id={id(`n-${g.id}`)} className="error mt-2">{error(`name-${g.id}`)}</p>
                  </div>
                )}
                {yes && events.length > 1 && (
                  <fieldset className="mt-5">
                    <legend className="mb-2 font-semibold">Which parts?</legend>
                    <div className="grid gap-2">
                      {events.map((e) => {
                        const on = a.going!.includes(e.id), last = on && a.going!.length === 1;
                        return <label key={e.id} className="choice"><input type="checkbox" checked={on} aria-disabled={last} onChange={() => !last && answer(g, { going: events.filter((x) => (x.id === e.id ? !on : a.going!.includes(x.id))).map((x) => x.id) })} /><span>{e.name}<span className="block text-moss">{longDay(e.start)}, {e.start.slice(11)}</span></span></label>;
                      })}
                    </div>
                    {a.going!.length === 1 && <p className="mt-2 text-moss">If {invitation.guests.length === 1 ? "you" : nameOf(g)} can&apos;t make this either, choose &ldquo;{g.companion ? "No, just me" : invitation.guests.length === 1 ? "No, I can't come" : "Can't come"}&rdquo; above.</p>}
                  </fieldset>
                )}
              </fieldset>
            );
          })}
          <details className="mt-8 border-t border-rule pt-4">
            <summary className="link w-fit min-h-11 content-center">Can I bring someone else?</summary>
            <p className="mt-2">{invitation.guests.some((g) => g.companion) ? `${allowance(invitation)} The garden seats a set number, so we can't stretch beyond that.` : allowance(invitation)} You can call or text her on {planner.phone}.</p>
          </details>
        </div>
      )}

      {step === "food" && (
        <div className="mt-6">
          <p>Leave anything blank that doesn&apos;t apply.</p>
          {coming.map((g) => {
            const a = draft.guests[g.id];
            return (
              <fieldset key={g.id} className="mt-8 border-t border-rule pt-6">
                <legend className="h3 display float-left w-full pb-3">{nameOf(g)}</legend>
                <p className="clear-both mb-2 font-semibold" id={id(`diet-${g.id}`)}>Anything the kitchen should know?</p>
                <div role="group" aria-labelledby={id(`diet-${g.id}`)} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {diets.filter((d) => d !== "child's menu" || g.child).map((d) => (
                    <label key={d} className="choice"><input type="checkbox" checked={a.diet.includes(d)} onChange={(e) => answer(g, { diet: e.target.checked ? [...a.diet, d] : a.diet.filter((x) => x !== d) })} /><span className="first-letter:uppercase">{d}</span></label>
                  ))}
                </div>
                <label htmlFor={id(`note-${g.id}`)} className="mt-5 block font-semibold">Anything else about food</label>
                <input id={id(`note-${g.id}`)} className="input mt-2" maxLength={200} value={a.dietNote} onChange={(e) => answer(g, { dietNote: e.target.value })} />
                <label htmlFor={id(`access-${g.id}`)} className="mt-5 block font-semibold">What would make the day easier?</label>
                <p id={id(`access-hint-${g.id}`)} className="mb-2 text-moss">A step-free route, a seat near the front, somewhere quiet. Only {planner.name.split(" ")[0]} can read this. The couple and the door team can&apos;t.</p>
                <textarea id={id(`access-${g.id}`)} className="input" rows={2} maxLength={400} aria-describedby={id(`access-hint-${g.id}`)} value={a.access} onChange={(e) => answer(g, { access: e.target.value })} />
              </fieldset>
            );
          })}
        </div>
      )}

      {step === "travel" && (
        <div className="mt-6 space-y-8">
          <p>All of this can wait. If you don&apos;t know yet, carry on and come back later.</p>
          <fieldset>
            <legend className="mb-3 font-semibold">Where would you like to stay?</legend>
            <div className="grid gap-2">
              {[...stays.map((s) => ({ id: s.id, text: s.name, more: `${s.area}, ${s.drive}, ${s.rate}` })), { id: "own" as const, text: "I'm making my own plans", more: "" }, { id: "help" as const, text: "I'd like some help choosing", more: "Naledi will get in touch" }].map((s) => (
                <label key={s.id} className="choice"><input type="radio" name={id("stay")} checked={draft.travel.stay === s.id} onChange={() => travel({ stay: s.id })} /><span>{s.text}{s.more && <span className="block text-moss">{s.more}</span>}</span></label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-6 sm:grid-cols-2">
            <div><label htmlFor={id("arrives")} className="font-semibold">Arriving in Cape Town</label><input id={id("arrives")} type="date" min="2027-10-01" max="2027-11-06" className="input mt-2" value={draft.travel.arrives} onChange={(e) => travel({ arrives: e.target.value })} /></div>
            <div><label htmlFor={id("flight")} className="font-semibold">Flight number, if you have it</label><input id={id("flight")} className="input mt-2" maxLength={40} value={draft.travel.flight} onChange={(e) => travel({ flight: e.target.value })} /></div>
          </div>
          <label className="choice"><input type="checkbox" checked={draft.travel.shuttle} onChange={(e) => travel({ shuttle: e.target.checked })} /><span>Save us seats on the shuttle<span className="block text-moss">From The Promenade Rooms and Kloof Street Lodge on the wedding day</span></span></label>
        </div>
      )}

      {step === "check" && (
        <div className="mt-6">
          <dl className="border-b border-rule">
            {invitation.guests.map((g) => {
              const a = draft.guests[g.id], yes = !!a.going?.length;
              if (g.companion && !yes) return null;
              return (
                <div key={g.id} className="grid gap-x-8 gap-y-1 border-t border-rule py-4 sm:grid-cols-[1fr_1.6fr]">
                  <dt className="font-semibold">{nameOf(g)}</dt>
                  <dd>{!yes ? "Can't come" : a.going!.length === events.length ? "Coming" + (events.length > 1 ? " to everything" : "") : `Coming to ${list(events.filter((e) => a.going!.includes(e.id)).map((e) => e.name.toLowerCase()))}`}{yes && <span className="block text-moss">Food: {dietOf(a) || "no special needs"}</span>}{yes && a.access.trim() && <span className="block text-moss">Private note for {planner.name.split(" ")[0]}: {a.access}</span>}</dd>
                </div>
              );
            })}
            {coming.length > 0 && <div className="grid gap-x-8 gap-y-1 border-t border-rule py-4 sm:grid-cols-[1fr_1.6fr]"><dt className="font-semibold">Staying</dt><dd>{stayName(draft.travel.stay)}{draft.travel.arrives && `, arriving ${longDay(draft.travel.arrives)}`}{draft.travel.shuttle && ", with shuttle seats"}</dd></div>}
          </dl>
          <div className="mt-8 space-y-6">
            {coming.length > 0 && <div><label htmlFor={id("song")} className="font-semibold">A song that will get you dancing</label><input id={id("song")} className="input mt-2" maxLength={120} value={draft.song} onChange={(e) => change({ ...draft, song: e.target.value })} /></div>}
            <div><label htmlFor={id("message")} className="font-semibold">A few words for Amara and Daniel</label><textarea id={id("message")} rows={3} maxLength={600} className="input mt-2" value={draft.message} onChange={(e) => change({ ...draft, message: e.target.value })} /></div>
          </div>
        </div>
      )}

      {!online && !byPlanner && (
        <p role="status" className="mt-8 border-l-4 border-bloom bg-shell px-5 py-4"><strong className="block">{waiting ? "Not sent yet" : "You're offline"}</strong>Your answers are saved on this device. {waiting ? "Come back to this page when you're connected and press send. " : ""}If you can&apos;t get online, call or text {planner.name} on {planner.phone} and she&apos;ll take your reply.</p>
      )}
      {waiting && online && <p role="status" className="mt-8 border-l-4 border-aloe bg-[#eef2ec] px-5 py-4"><strong>You&apos;re back online.</strong> Your reply hasn&apos;t been sent yet. Press send when you&apos;re ready.</p>}

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <button className="btn">{step === "check" ? (byPlanner ? "Save this reply" : invitation.reply ? "Send my changes" : "Send our reply".replace("our", invitation.guests.length > 1 ? "our" : "my")) : "Continue"}</button>
        {step !== "who" && <button type="button" className="btn quiet" onClick={() => (byPlanner ? go(steps[steps.indexOf(step) - 1]) : history.back())}>Back</button>}
      </div>
      {!byPlanner && step === "check" && <p className="mt-6 text-sm text-moss">Your details are used to run this wedding and nothing else, and would be deleted 60 days afterwards. In this demo, they never leave your browser.</p>}
      {!byPlanner && statusOf(invitation) !== "waiting" && step === "who" && <p className="mt-6 text-moss">Your current reply stays in place until you send the new one.</p>}
    </form>
  );
}
