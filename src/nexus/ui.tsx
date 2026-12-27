"use client";
import { Bookmark, BookmarkCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { count, describe, interest, list, personById, toggleSession } from "./logic";
import { dayIds, days, halls, themes, type Day, type Session, type Speaker, type State, type ThemeId } from "./model";
import { portraits } from "./portraits";
import { as, attempt, setDevice, useDevice, useOnline, useReady, useSummit } from "./store";

export const tint = (theme: ThemeId) => ({ "--theme": themes[theme].colour }) as React.CSSProperties;
export const names = (s: State, ids: string[]) => list(ids.map((id) => s.speakers.find((x) => x.id === id)?.name ?? "")) || "Speaker to be confirmed";

export function useMe() {
  const s = useSummit(), { me } = useDevice(), ready = useReady();
  return ready && me ? personById(s, me) : undefined;
}

/** The slanted outlines that sit behind headings. */
export function Slants({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={`slants ${className}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1" preserveAspectRatio="xMaxYMin slice">
      <path d="M150 0h250M150 0 110 130h290M110 130 70 260h330M260 130l-40 130" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
/** The backdrop most dark sections share: a glow, a wide grid and a little grain. */
export const Backdrop = ({ centre, slants }: { centre?: boolean; slants?: boolean }) => <><div className={`glow ${centre ? "centre" : ""}`} /><div className="lines" /><div className="grain" />{slants && <Slants className="right-0 top-[22%] h-[78%] w-[40%] max-md:hidden" />}</>;
/** Three days as one bar: the chosen day opens out, the others wait beside it. */
export function DayBar({ day, set }: { day: Day | null; set: (d: Day) => void }) {
  return (
    <div role="group" aria-label="Day" className="flex gap-[3px]">
      {dayIds.map((d, i) => <button key={d} type="button" aria-pressed={day === d} onClick={() => set(d)} className="card min-h-12 flex-row! items-center gap-2 whitespace-nowrap px-4 text-[0.95rem] transition-[flex-grow] duration-500 aria-pressed:grow max-sm:px-3 aria-[pressed=false]:bg-transparent!"><span className="time muted max-[26rem]:hidden">0{i + 1}</span><span className="muted max-[26rem]:hidden">/</span>{day === d ? <><span className="max-sm:hidden">{days[d].long}</span><span className="sm:hidden">{days[d].short}</span></> : <span>{days[d].short}</span>}</button>)}
    </div>
  );
}
/** A heading whose last words take the summit's colour. */
export function Two({ text }: { text: string }) {
  const words = text.split(" "), n = words.length >= 4 ? 2 : 1;
  return words.length === 1 ? <span className="hl">{text}</span> : <>{words.slice(0, -n).join(" ")} <span className="hl">{words.slice(-n).join(" ")}</span></>;
}
export function PageTop({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: ReactNode }) {
  return <div className="stage -mt-(--header) overflow-hidden pt-(--header)"><Backdrop slants /><div className="page pb-12 pt-12 sm:pb-16 sm:pt-20">{eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}<h1 className="h1 max-w-4xl"><Two text={title} /></h1>{children && <div className="mt-6 max-w-2xl text-[clamp(1.02rem,1.3vw,1.15rem)] text-pretty">{children}</div>}</div></div>;
}
export const Theme = ({ id }: { id: ThemeId }) => <span className="tag hue" style={tint(id)}>{themes[id].name}</span>;

/** A speaker's picture: the one they've just sent, or the one on file. Until there is one, it's a voiceprint drawn from their name. */
export function Face({ who, sizes, alt = "", className = "", live }: { who: Speaker; sizes: string; alt?: string; className?: string; live?: boolean }) {
  // Uploaded photos live in the visitor's own browser, so there's nothing for an image service to optimise.
  // eslint-disable-next-line @next/next/no-img-element
  if (who.photo) return <img src={who.photo} alt={alt} className={`face ${live ? "live" : ""} aspect-square w-full rounded-[7px] object-cover ${className}`} />;
  const portrait = who.done.includes("headshot") && portraits[who.id];
  if (portrait) return <Image src={portrait} alt={alt} sizes={sizes} placeholder="blur" className={`face ${live ? "live" : ""} aspect-square w-full rounded-[7px] object-cover ${className}`} />;
  const bars = voice(who.name);
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={`face ${live ? "live" : ""} aspect-square w-full rounded-[7px] ${className}`} aria-hidden="true">
      <rect width="100" height="100" fill={themes[who.theme].colour} />
      {bars.map((h, n) => <rect key={n} x={8.5 + n * 5} y={50 - h / 2} width="3" height={h} rx="1.5" fill="#0a110f" />)}
    </svg>
  );
}
function voice(name: string) {
  let seed = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const next = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
  return Array.from({ length: 17 }, (_, n) => { const swell = Math.sin(((n + 1) / 18) * Math.PI); return Math.round((8 + swell * 62 * (0.35 + next() * 0.65)) * 10) / 10; });
}

/** Before registering, picks are kept on the device. After, they're in the person's plan and follow the summit's rules. */
export function useSave(session: Session) {
  const me = useMe(), s = useSummit(), device = useDevice(), online = useOnline(), ready = useReady();
  const saved = ready && (me ? me.saved.includes(session.id) : device.saved.includes(session.id));
  const waiting = !!me && (s.waits[session.id] ?? []).includes(me.id);
  function toggle(): string {
    if (!online) return "You're offline, so this can't be changed right now. Your schedule is still here to read.";
    if (!me) {
      setDevice({ saved: saved ? device.saved.filter((x) => x !== session.id) : [...device.saved, session.id] });
      return saved ? "Removed." : session.reserve ? "Kept on this device. Register to claim a place." : "Kept on this device. It joins your schedule when you register.";
    }
    const r = attempt((x) => toggleSession(x, as(me.name), me.id, session.id));
    return !r.ok ? `${r.why}.` : r.result === "saved" ? (session.reserve ? "You have a place." : "In your schedule.") : r.result === "waiting" ? "It's full, so you're on the waiting list. A place is yours automatically if one comes up." : "Removed.";
  }
  return { saved, waiting, toggle, me };
}
export function SaveButton({ session, wide }: { session: Session; wide?: boolean }) {
  const { saved, waiting, toggle } = useSave(session);
  const [said, setSaid] = useState("");
  const on = saved || waiting;
  const words = waiting ? "Waiting" : saved ? (session.reserve ? "Place held" : "Saved") : session.reserve ? "Get a place" : "Save";
  if (session.cancelled && !saved) return null;
  return (
    <div className={wide ? "" : "md:text-right"}>
      <button type="button" aria-pressed={on} onClick={() => setSaid(toggle())} className={`btn ${wide ? "" : "small"} ${on ? "kept" : "quiet"}`}>
        {on ? <BookmarkCheck className="size-4" aria-hidden="true" /> : <Bookmark className="size-4" aria-hidden="true" />}{words}<span className="sr-only">: {session.title}</span>
      </button>
      <p role="status" className={`text-sm ${said ? "mt-2" : ""} ${wide ? "max-w-sm" : "max-w-52 md:ml-auto"}`}>{said}</p>
    </div>
  );
}

/** One session, the same everywhere. A changed detail always shows the old one beside it. */
export function SessionRow({ session: x, children, level: H = "h3" }: { session: Session; children?: ReactNode; level?: "h3" | "h4" }) {
  const s = useSummit();
  const change = s.changes.findLast((c) => c.session === x.id);
  const n = interest(s)[x.id] ?? 0, seats = halls[x.hall].seats;
  const moved = change && !x.cancelled && (change.before.hall !== x.hall || change.before.start !== x.start);
  return (
    <li className="row" style={tint(x.theme)} data-off={x.cancelled || undefined}>
      <div>
        <p className="time text-xl leading-tight"><span className={x.cancelled ? "line-through" : ""}>{x.start}</span> <span className="text-sm muted">to {x.end}</span></p>
        <p className="mt-1 text-sm muted">{halls[x.hall].name}</p>
        {moved && <p className="text-sm was">{change.before.start !== x.start ? `${change.before.start} ` : ""}{change.before.hall !== x.hall && halls[change.before.hall].name}</p>}
      </div>
      <div className="min-w-0">
        <H className="h3"><Link href={`/nexus/programme/${x.id}`} className="hover:underline">{x.title}</Link></H>
        <p className="mt-1.5 muted">{names(s, x.speakers)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          <span className="tag soft">{x.format}</span><Theme id={x.theme} />
          {x.cancelled ? <span className="tag">Cancelled</span> : x.full ? <span className="tag">Full, doors closed</span> : x.reserve ? <span className="muted">{n >= seats ? "Full, with a waiting list" : `${count(seats - n, "place")} left`}</span> : n > seats * 0.9 ? <span className="tag soft">Popular: arrive early</span> : null}
          {moved && <span className="tag">Moved</span>}
        </div>
      </div>
      {children ?? <SaveButton session={x} />}
    </li>
  );
}

/** The same session as a card, for the programme grid. */
export function SessionCard({ session: x }: { session: Session }) {
  const s = useSummit();
  const change = s.changes.findLast((c) => c.session === x.id);
  const n = interest(s)[x.id] ?? 0, seats = halls[x.hall].seats;
  const moved = change && !x.cancelled && (change.before.hall !== x.hall || change.before.start !== x.start);
  return (
    <li className="card p-5" style={tint(x.theme)} data-off={x.cancelled || undefined}>
      <p className="time text-2xl tracking-[-0.03em]"><span className={x.cancelled ? "line-through" : ""}>{x.start}</span> <span className="text-sm muted">to {x.end}</span></p>
      <p className="eyebrow mt-1">{halls[x.hall].name}{moved && <span className="was ml-2">{change.before.start !== x.start ? `${change.before.start} ` : ""}{change.before.hall !== x.hall && halls[change.before.hall].name}</span>}</p>
      <p className="mt-7 flex flex-wrap gap-1.5"><span className="tag soft">{x.format}</span><Theme id={x.theme} />{x.cancelled ? <span className="tag">Cancelled</span> : x.full ? <span className="tag">Full, doors closed</span> : null}{moved && <span className="tag">Moved</span>}</p>
      <h3 className="mt-3 text-[1.05rem] font-medium leading-snug"><Link href={`/nexus/programme/${x.id}`} className="hover:underline">{x.title}</Link></h3>
      <p className="mt-1.5 text-sm muted">{names(s, x.speakers)}</p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-6">
        <p className="pb-2.5 text-sm muted">{x.cancelled ? "" : x.reserve ? (n >= seats ? "Full, with a waiting list" : `${count(seats - n, "place")} left`) : n > seats * 0.9 ? "Popular: arrive early" : `${seats} seats`}</p>
        <SaveButton session={x} />
      </div>
    </li>
  );
}

export function ChangeNote({ id, reason = true }: { id: string; reason?: boolean }) {
  const s = useSummit();
  const c = s.changes.find((x) => x.id === id);
  if (!c) return null;
  return <><p className="font-semibold">{describe(s, c).join(". ")}</p>{reason && c.reason && <p>{c.reason}</p>}</>;
}

type FieldProps = { label: string; hint?: string; error?: string; id?: string; optional?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & { area?: boolean; options?: string[] | [string, string][] };
export function Field({ label, hint, error, id: given, optional, area, options, className = "", ...rest }: FieldProps) {
  const made = useId(), id = given ?? made;
  const props = { ...rest, id, "aria-invalid": error ? (true as const) : undefined, "aria-describedby": [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined, className: "input mt-1.5" };
  return (
    <div className={className}>
      <label htmlFor={id} className="font-semibold">{label}{optional && <span className="font-normal muted"> (optional)</span>}</label>
      {hint && <p id={`${id}-h`} className="text-sm muted">{hint}</p>}
      {area ? <textarea rows={4} {...(props as unknown as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} /> : options ? (
        <select {...(props as unknown as React.SelectHTMLAttributes<HTMLSelectElement>)}>{options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{t}</option>; })}</select>
      ) : <input {...props} />}
      {error && <p id={`${id}-e`} className="error mt-1.5">{error}</p>}
    </div>
  );
}

/** Shrinks a chosen picture in the browser, so a huge photo from a phone still works. */
export async function shrink(file: File, side: number, square = true): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Choose a JPG, PNG or WebP picture");
  if (file.size > 15e6) throw new Error("That picture is over 15 MB. Choose a smaller one");
  const img = await createImageBitmap(file).catch(() => { throw new Error("We couldn't open that picture. Try saving it as a JPG first"); });
  const c = document.createElement("canvas");
  if (square) {
    const cut = Math.min(img.width, img.height);
    if (cut < 300) throw new Error("That picture is too small to print. It needs to be at least 300 pixels wide");
    c.width = c.height = side;
    // Portraits keep a little more of the top, where the face usually is.
    c.getContext("2d")!.drawImage(img, (img.width - cut) / 2, (img.height - cut) / 3, cut, cut, 0, 0, side, side);
  } else {
    const k = Math.min(1, side / Math.max(img.width, img.height));
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  }
  return c.toDataURL(square ? "image/jpeg" : "image/webp", 0.82);
}
export const slotWords = (x: Session) => `${days[x.day].long}, ${x.start} to ${x.end}, ${halls[x.hall].name}`;
