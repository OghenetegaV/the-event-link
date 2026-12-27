"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import lilies from "./art/card-lilies.jpg";
import trimBottom from "./art/trim-bottom.webp";
import trimTop from "./art/trim-top.webp";
import { Cover } from "./cover";
import { calendar, clock, download, fullDate, longDay, when } from "./format";
import { dietOf, findInvitation, goingTo, guestName, list, markOpened, statusOf, tableName } from "./logic";
import { dear, letterFor } from "./letters";
import { planner, replyBy, stayName, type Invitation } from "./model";
import { EventRow } from "./programme";
import { as, setDevice, update, useDevice, useReady, useWedding } from "./store";

/** Finds the invitation for the code in the address, or explains plainly why it can't be shown. */
export function useInvitation() {
  const { code } = useParams<{ code: string }>();
  return findInvitation(useWedding(), code ?? "");
}
export function NoInvitation({ replaced }: { replaced: boolean }) {
  return (
    <div className="page py-16 sm:py-24">
      <h1 className="h1 max-w-3xl">{replaced ? "This link has been replaced" : "We can't find this invitation"}</h1>
      <p className="mt-6 max-w-xl text-lg">
        {replaced ? "A newer link was sent to you, and this older one was switched off to keep your details private. Your reply is safe." : "The link may have been cut short when it was copied. Try opening it again from the original message, or type your code."}
      </p>
      <Link href="/ever-after/rsvp" className="btn mt-8">{replaced ? "Send me my current link" : "Find my invitation"}</Link>
      <p className="mt-6">Or call or text {planner.name}: {planner.phone}</p>
    </div>
  );
}

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function InvitationScreen() {
  const found = useInvitation();
  if (found.status !== "found") return <NoInvitation replaced={found.status === "replaced"} />;
  return <Opened key={found.invitation.id} invitation={found.invitation} />;
}

/** A small gilded sprig between the letter and the invitation itself. */
function Flourish() {
  return (
    <svg viewBox="0 0 240 28" className="mx-auto my-6 w-52 text-gilt" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
      {[1, -1].map((s) => (
        <g key={s} transform={`translate(120 14) scale(${s} 1)`}>
          <path d="M14 0C34-11 48 11 70 1S98-5 112 0" />
          {[[30, -4, -35], [44, 2, 40], [60, 4, -30], [76, -1, 35], [92, -2, -30]].map(([x, y, r]) => <path key={x} d="M0 0C3-5 9-6 13-3 9 1 4 2 0 0Z" fill="currentColor" stroke="none" transform={`translate(${x} ${y}) rotate(${r})`} />)}
        </g>
      ))}
      <path d="M120 20C111 13 110 8 114 6c3-1 5 1 6 3 1-2 3-4 6-3 4 2 3 7-6 14Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Opened({ invitation }: { invitation: Invitation }) {
  const state = useWedding();
  const device = useDevice();
  const ready = useReady();
  const router = useRouter();
  const [again, setAgain] = useState(0);
  const [open, setOpen] = useState(false);
  const { code } = invitation;
  // Demo links end in ?envelope, so the envelope plays however many times someone has been here.
  const demo = ready && location.search === "?envelope";
  const seen = ready && !demo && device.opened.includes(code);
  const letter = letterFor(invitation);

  useBeforePaint(() => {
    delete document.documentElement.dataset.opened;
  }, []);
  useEffect(() => {
    update((s) => markOpened(s, invitation.id, as(invitation.salutation)));
    setDevice({ mine: code });
    navigator.serviceWorker?.ready.then((r) => r.active?.postMessage({ keep: [`/ever-after/i/${code}`, `/ever-after/i/${code}/pass`, `/ever-after/i/${code}/reply`] })).catch(() => {});
  }, [invitation.id, invitation.salutation, code]);

  function uncovered() {
    setOpen(true);
    setAgain(0);
    // Refreshing or coming back from another page should land on the card, not the envelope again.
    if (demo) history.replaceState(history.state, "", location.pathname);
    setDevice({ opened: [...new Set([...device.opened, code])] });
  }
  const covered = again > 0 || (!open && !seen);
  // Once the envelope has gone, keyboard and screen reader users carry on from the card.
  useEffect(() => { if (open && !covered) document.getElementById("invited")?.focus({ preventScroll: true }); }, [open, covered]);
  const { reply } = invitation;
  const status = statusOf(invitation);
  const events = state.events.filter((e) => invitation.events.includes(e.id));
  const ceremony = state.events.find((e) => e.id === "ceremony")!;
  const moved = state.changes.some((c) => c.id === "ceremony");
  const drafts = ready && device.drafts[invitation.id];
  const anyone = status === "coming" || status === "partly";
  const people = invitation.guests.filter((g) => !g.companion || goingTo(invitation, g).length);

  return (
    <>
      {covered && <Cover key={again} name={invitation.household} first={!again} onDone={uncovered} />}
      <div inert={covered && ready ? true : undefined}>
        <section className="relative overflow-hidden bg-shell">
          <div className="page py-10 sm:py-16">
            <article className="invite mx-auto max-w-4xl text-center" aria-labelledby="invited">
              <Image src={trimTop} alt="" preload sizes="(min-width: 640px) 26rem, 62vw" className="trim-top" />
              <Image src={trimBottom} alt="" sizes="(min-width: 640px) 26rem, 62vw" className="trim-bottom" />
              <div className="relative mx-auto max-w-lg">
                <h1 id="invited" tabIndex={-1} className="hand text-[clamp(2rem,6vw,2.6rem)]! leading-tight! tracking-normal! outline-none">{dear(invitation.salutation)}</h1>
                <p className="hand mt-4 text-[1.55em] leading-[1.4]!">{letter.text}</p>
                <p className="hand mt-3 text-[1.55em]">{letter.from.includes(" ") ? "All our love" : "All my love"}, {letter.from}</p>
                <Flourish />
                <p className="display text-[1.3em] italic">With full hearts, we ask you to be with us<br className="max-sm:hidden" /> on the day we marry</p>
              </div>
              <p className="names display relative"><span className="max-sm:block">Amara</span> <span className="amp max-sm:block max-sm:text-[0.7em]">&amp;</span> <span className="max-sm:block">Daniel</span></p>
              <div className="relative mx-auto max-w-lg">
                <p className="display mt-6 text-[clamp(1.35rem,3.4vw,1.8rem)] leading-snug">{moved ? fullDate(ceremony.start) : "Saturday 6 November 2027"}<br />{moved ? `at ${clock(ceremony.start)}, in ${ceremony.place[0].toLowerCase() + ceremony.place.slice(1)}` : "at half past three, in the lily garden"}<br />Constantia, Cape Town</p>
                {moved && <p className="mx-auto mt-5 max-w-md bg-shell px-4 py-3"><strong>The plan has changed.</strong> The new details are here and further down the page.</p>}
                {!reply && state.repliesOpen && <Link href={`/ever-after/i/${code}/reply`} className="btn mt-8">{drafts ? "Finish your reply" : "Reply to your invitation"}</Link>}
                {!reply && state.repliesOpen && <p className="mx-auto mt-4 max-w-xs">{drafts ? "We've kept the answers you started on this device." : `Please tell us by ${fullDate(replyBy)}, so we can save your place. It takes about two minutes.`}</p>}
                {reply && <p className="mt-8 text-lg font-semibold">{status === "declined" ? "Thank you for telling us. You'll be in our hearts all day." : "You've replied. We can't wait to hold you."}</p>}
              </div>
            </article>
            <div className="mt-4 flex flex-wrap justify-center gap-x-6">
              <Link href="/ever-after" className="link inline-flex min-h-11 items-center">Step inside our wedding website</Link>
              <button type="button" className="link min-h-11 motion-reduce:hidden" onClick={() => { scrollTo(0, 0); setAgain((n) => n + 1); }}>Open the envelope again</button>
              <button type="button" className="link min-h-11" onClick={() => { setDevice({ mine: "" }); router.push("/ever-after/rsvp"); }}>Not {invitation.guests.length > 1 ? "your invitation" : invitation.salutation}?</button>
            </div>
          </div>
        </section>

        {!state.repliesOpen && (
          <div className="page pt-10"><p className="border-l-4 border-bloom bg-shell px-5 py-4"><strong className="block">Replies are now closed</strong>The caterers have their numbers. If anything has changed for you, call or text {planner.name} on {planner.phone} and she&apos;ll update it.</p></div>
        )}

        {reply && (
          <section className="page pt-14 sm:pt-20" aria-labelledby="your-reply">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div><h2 id="your-reply" className="h2">Your reply</h2><p className="mt-2 text-moss">Sent by {reply.by}, {when(reply.at)}</p></div>
              {state.repliesOpen && <Link href={`/ever-after/i/${code}/reply`} className="btn quiet">{drafts ? "Finish your changes" : "Change your reply"}</Link>}
            </div>
            <ul className="mt-8">
              {people.map((g) => {
                const going = goingTo(invitation, g), answer = reply.guests[g.id];
                return (
                  <li key={g.id} className="grid gap-x-10 gap-y-1 border-t border-rule py-5 sm:grid-cols-[1fr_1.7fr]">
                    <h3 className="h3">{guestName(invitation, g)}</h3>
                    <div>
                      <p className="font-semibold">{going.length === 0 ? "Can't come" : going.length === invitation.events.length ? "Coming" + (going.length > 1 ? " to everything" : "") : `Coming to ${list(events.filter((e) => going.includes(e.id)).map((e) => e.name.toLowerCase()))}`}</p>
                      {going.length > 0 && <p className="text-moss">Food: {dietOf(answer) || "no special needs"}{answer.access && ". We have your private access note"}</p>}
                      {g.table && <p className="text-moss">Table: {tableName(g.table)} (this may still change)</p>}
                    </div>
                  </li>
                );
              })}
              {anyone && <li className="grid gap-x-10 gap-y-1 border-t border-rule py-5 sm:grid-cols-[1fr_1.7fr]"><h3 className="h3">Staying</h3><p>{stayName(reply.travel.stay)}{reply.travel.arrives && `, arriving ${longDay(reply.travel.arrives)}`}{reply.travel.shuttle && ". Shuttle seats requested"}</p></li>}
            </ul>
            {anyone && (
              <div className="flex flex-wrap gap-4 border-t border-rule pt-6">
                <Link href={`/ever-after/i/${code}/pass`} className="btn">See your entry pass</Link>
                <button type="button" className="btn quiet" onClick={() => download("amara-and-daniel.ics", "text/calendar", calendar(state.events, invitation, state.changes.length, new Date().toISOString()))}>Add to your calendar</button>
              </div>
            )}
            {invitation.past.length > 0 && (
              <details className="mt-6"><summary className="link w-fit min-h-11 content-center">Earlier replies ({invitation.past.length})</summary>
                <ul className="mt-2 space-y-1 text-moss">{invitation.past.map((p) => <li key={p.at}>{when(p.at)}, by {p.by}: {list(invitation.guests.filter((g) => p.guests[g.id]?.going?.length).map((g) => g.name || p.guests[g.id].name || "guest")) || "nobody"} coming</li>)}</ul>
              </details>
            )}
          </section>
        )}

        {status !== "declined" && (
          <section className="page gap-y" aria-labelledby="your-weekend">
            <h2 id="your-weekend" className="h2 mb-10">{events.length > 1 ? "Your weekend" : "Your afternoon"}</h2>
            <ol>
              {events.map((e) => {
                const who = anyone ? people.filter((g) => goingTo(invitation, g).includes(e.id)) : [];
                return <EventRow key={e.id} event={e} change={state.changes.find((c) => c.id === e.id)} going={!anyone ? undefined : who.length === 0 ? "You said you can't make this one" : invitation.guests.length > 1 ? `${list(who.map((g) => guestName(invitation, g).split(" ")[0]))} ${who.length > 1 ? "are" : "is"} going` : "You're going"} />;
              })}
            </ol>
            <p className="border-t border-rule pt-5 text-moss">Times are Cape Town time. {events.length > 1 ? "The last one ends" : "It ends"} at {clock(events.at(-1)!.end)} on {longDay(events.at(-1)!.end)}.</p>
          </section>
        )}

        <section className="relative">
          <Image src={lilies} alt="" sizes="100vw" className="h-72 w-full object-cover object-[45%_62%] sm:h-96" />
          <div className="page grid gap-10 py-14 sm:py-20 md:grid-cols-2 md:gap-16">
            <div><h2 className="h3">Planning your trip</h2><p className="mt-3">Rooms we&apos;re holding, airport advice, and what to check about visas before you book.</p><Link href="/ever-after/travel" className="link mt-3 inline-flex min-h-11 items-center">Travel and staying</Link></div>
            <div><h2 className="h3">Something not right?</h2><p className="mt-3">A name spelled wrong, or something you&apos;d rather say than type? Call or text {planner.name} on <a className="link whitespace-nowrap" href={`tel:${planner.phone.replaceAll(" ", "")}`}>{planner.phone}</a>.</p></div>
          </div>
        </section>
      </div>
    </>
  );
}
