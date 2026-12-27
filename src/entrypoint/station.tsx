"use client";
import { ArrowRight, Camera, CameraOff, Check, CircleAlert, DoorOpen, Hand, Keyboard, Search, ShieldAlert, UserPlus, WifiOff, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useConnection } from "@/lib/persisted";
import { useScanner } from "./camera";
import { pretty } from "./guests";
import { passes } from "./guide";
import { admit, callSupervisor, find, goOffline, guestOf, isOffline, known, override, recent, reconnect, requestWalkIn, reviews, scan, summary, undo, waiting } from "./logic";
import { categories, clockText, doorIds, doors, may, zoneIds, zones, type DoorId, type Entry, type Guest, type State, type Verdict } from "./model";
import { attempt, read, setDevice, supervisorName, teamName, update, useDemo, useDevice, useReady } from "./store";
import { CategoryChip, TopBar, usePin, useReason } from "./ui";

const how = { scan: "Scanned", typed: "Code typed", search: "Found by name", "walk-in": "Walk-in", supervisor: "Supervisor" } as const;
const allowed = (g: Guest) => zoneIds.filter((z) => may(g, z)).map((z) => zones[z].name).join(", ");
const buzz = (pattern: number | number[]) => { try { navigator.vibrate?.(pattern); } catch {} };

type Shown = { verdict: Verdict; id: number; called?: boolean };

/** The answer to a scan: one colour and one word, then what to do about it. */
function Result({ shown, door, state, onNext, onFind, onCall, onOverride, onUndo }: { shown: Shown; door: DoorId; state: State; onNext: () => void; onFind: () => void; onCall: () => void; onOverride: () => void; onUndo: (e: Entry) => void }) {
  const v = shown.verdict, head = useRef<HTMLHeadingElement>(null), [held, setHeld] = useState(false);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, [shown.id]);
  const quick = v.kind === "admit" || (v.kind === "repeat" && v.again);
  // A plain "come in" clears itself so the queue keeps moving. Anything that needs thought stays until it's dismissed.
  useEffect(() => { if (!quick || held) return; const t = setTimeout(onNext, 7000); return () => clearTimeout(t); }, [quick, held, onNext, shown.id]);
  const kind = quick ? "admit" : v.kind === "repeat" ? "wait" : v.kind === "denied" || v.kind === "closed" ? "door" : "stop";
  const Icon = kind === "admit" ? Check : kind === "wait" ? Hand : kind === "door" ? DoorOpen : X;
  const word = v.kind === "admit" ? "Admit" : v.kind === "repeat" ? (v.again ? "Already in" : "Already used") : v.kind === "denied" ? "Wrong door" : v.kind === "closed" ? "Not open yet" : v.kind === "cancelled" ? "Pass cancelled" : "Not valid";
  const g = "guest" in v ? v.guest : null, offline = isOffline(state, door);
  return (
    <section className="result" data-kind={kind} aria-live="assertive" onPointerDown={() => setHeld(true)} onKeyDown={() => setHeld(true)}>
      <p className="label flex items-center gap-2"><span className="grid size-7 place-items-center rounded-full bg-black/20"><Icon className="size-4" strokeWidth={3} aria-hidden="true" /></span>{doors[door].name} / {clockText(state.clock)}</p>
      <h2 ref={head} tabIndex={-1} className="shout mt-4 text-[clamp(3.4rem,13vw,7rem)] outline-none">{word}</h2>
      {g && <p className="mt-3 text-[clamp(1.6rem,5vw,2.6rem)] font-bold leading-tight tracking-tight">{g.name}</p>}
      {g && <p className="mt-1 text-lg opacity-90">{g.company}</p>}
      {g && <p className="mt-4 flex flex-wrap gap-2"><CategoryChip g={g} />{g.table && <span className="chip">{g.table}</span>}<span className="chip">{pretty(g.code)}</span></p>}
      <div className="mt-5 grid gap-3 text-lg leading-snug">
        {v.kind === "admit" && <p>May also enter: {allowed(g!)}.</p>}
        {v.kind === "admit" && g!.note && <p className="note">{g!.note}</p>}
        {v.kind === "admit" && v.entry.how === "supervisor" && <p className="note">Let in by a supervisor: {v.entry.reason}</p>}
        {v.kind === "admit" && v.offline && <p className="note flex gap-2.5"><WifiOff className="mt-0.5 size-5 shrink-0" aria-hidden="true" />Saved on this device. It&apos;ll be sent when the signal comes back.</p>}
        {v.kind === "repeat" && v.again && <p>You let them in here a moment ago. Nothing has been counted twice.</p>}
        {v.kind === "repeat" && !v.again && <><p className="font-semibold">Let in at {doors[v.first.door].name} at {clockText(v.first.at)}.</p><p>Don&apos;t let them in yet. Ask to see their ID, check it against the name above, and call a supervisor.</p>{offline && <p className="note flex gap-2.5"><WifiOff className="mt-0.5 size-5 shrink-0" aria-hidden="true" />This door has no signal, so this comes from its own copy of the list.</p>}</>}
        {v.kind === "denied" && <><p className="font-semibold">This pass isn&apos;t for the {zones[v.zone].name.toLowerCase()}.</p><p>It covers: {allowed(g!)}. Point them to the right door.</p></>}
        {v.kind === "closed" && <p className="font-semibold">The {zones[v.zone].name.toLowerCase()} opens at {clockText(zones[v.zone].opens)}. Their pass is fine, so ask them to come back then.</p>}
        {v.kind === "cancelled" && <><p className="font-semibold">{v.reason}</p><p>Don&apos;t let them in on this pass. Call a supervisor, who can look them up.</p></>}
        {v.kind === "invalid" && <p className="font-semibold">{v.why === "forged" ? "This pass has been copied or changed. It doesn't match the organizer's record." : v.why === "unknown" ? `No pass has the code ${v.text}. Check it and type it again, or find them by name.` : "That isn't a pass for this event. It may be a different QR code."}</p>}
        {shown.called && <p className="note flex gap-2.5" role="status"><ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />A supervisor has been asked to come to {doors[door].name.toLowerCase()}. Ask the guest to wait to one side.</p>}
      </div>
      <div className="mt-auto flex flex-wrap gap-3 pt-7">
        <button type="button" className="btn solid" onClick={onNext}>Next guest <ArrowRight className="size-5" aria-hidden="true" /></button>
        {v.kind === "admit" && <button type="button" className="btn" onClick={() => onUndo(v.entry)}>Wrong person?</button>}
        {(v.kind === "cancelled" || (v.kind === "repeat" && !v.again)) && !shown.called && <button type="button" className="btn" onClick={onCall}>Call a supervisor</button>}
        {v.kind === "denied" && <button type="button" className="btn" onClick={onOverride}>Supervisor override</button>}
        {v.kind === "invalid" && <button type="button" className="btn" onClick={onFind}>Find them by name</button>}
      </div>
      {quick && !held && <i className="timer" aria-hidden="true" />}
    </section>
  );
}

function Scanner({ onRead }: { onRead: (text: string) => void }) {
  const video = useRef<HTMLVideoElement>(null), [on, setOn] = useState(false), [typing, setTyping] = useState(false);
  const camera = useScanner(video, on, onRead);
  const trouble = camera === "refused" ? "The camera is blocked for this site. Allow it in your browser's settings, or type the code instead." : camera === "missing" ? "This device has no camera we can use. Type the code under the QR instead." : "";
  return (
    <div className="grid gap-4">
      <div className="lens">
        <video ref={video} muted playsInline className={camera === "on" ? "" : "hidden"} aria-label="Camera view" />
        {camera === "on" ? <><div className="frame" aria-hidden="true"><i /><i /><i /><i /></div><div className="sweep" aria-hidden="true" /><p className="absolute inset-x-0 bottom-5 text-center font-semibold drop-shadow">Hold the guest&apos;s QR code inside the corners</p></> : (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div className="frame opacity-40" aria-hidden="true"><i /><i /><i /><i /></div>
            <div className="relative grid justify-items-center gap-4">
              {trouble ? <CameraOff className="size-10 text-(--wait)" aria-hidden="true" /> : <Camera className="size-10 text-(--lime)" aria-hidden="true" />}
              <p className="max-w-xs text-lg font-semibold leading-snug" role={trouble ? "alert" : undefined}>{trouble || (camera === "starting" ? "Starting the camera…" : "Ready for the next guest")}</p>
              {camera !== "starting" && !trouble && <button type="button" className="btn lime" onClick={() => setOn(true)}><Camera className="size-5" aria-hidden="true" />Turn on the camera</button>}
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {camera === "on" && <button type="button" className="btn ghost small" onClick={() => setOn(false)}><CameraOff className="size-4" aria-hidden="true" />Turn the camera off</button>}
        <button type="button" className="btn ghost small" aria-expanded={typing} onClick={() => setTyping(!typing)}><Keyboard className="size-4" aria-hidden="true" />Type a code instead</button>
      </div>
      {typing && <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, text = String(new FormData(f).get("code") ?? "").trim(); if (text) { onRead(text); f.reset(); } }}>
        <div className="min-w-0 grow"><label htmlFor="code" className="name">The 8 letters and numbers under the QR</label><input id="code" name="code" autoFocus autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="ABCD-2345" className="field mono uppercase" /></div>
        <button className="btn">Check</button>
      </form>}
    </div>
  );
}

function Finder({ state, door, onPick }: { state: State; door: DoorId; onPick: (g: Guest) => void }) {
  const [q, setQ] = useState(""), [chosen, setChosen] = useState<Guest | null>(null);
  const found = find(state, q), seen = known(state, door), zone = doors[door].zone;
  const status = (g: Guest) => { const e = seen.find((x) => x.guest === g.id && x.zone === zone && !state.undone[x.id]); return g.cancelled || state.blocked[g.id] ? "Pass cancelled" : e ? `In since ${clockText(e.at)}` : "Not here yet"; };
  if (chosen) return (
    <div className="card p-5 sm:p-7">
      <p className="label">Before you let them in</p>
      <h2 className="mt-2 text-3xl">{chosen.name}</h2>
      <p className="mt-1 text-lg dim">{chosen.company}</p>
      <p className="mt-3 flex flex-wrap gap-2"><CategoryChip g={chosen} />{chosen.table && <span className="chip soft">{chosen.table}</span>}</p>
      <p className="mt-5 text-lg leading-snug">Ask to see their ID, or ask for the last four digits of the phone number they gave us: <b className="mono">{chosen.phone ? chosen.phone.slice(-4) : "none on file"}</b>.</p>
      <div className="mt-6 flex flex-wrap gap-3"><button type="button" className="btn" onClick={() => onPick(chosen)}>It&apos;s them, let them in</button><button type="button" className="btn ghost" onClick={() => setChosen(null)}>Back to the list</button></div>
    </div>
  );
  return (
    <div className="grid gap-4">
      <div><label htmlFor="find" className="name">Name, company, phone or pass code</label><div className="relative"><Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 dim" aria-hidden="true" /><input id="find" type="search" autoFocus autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Start typing" className="field pl-12!" /></div></div>
      <div aria-live="polite">
        {q.trim().length >= 2 && !found.length && <div className="card p-5"><p className="text-lg font-semibold">Nobody on the list matches &ldquo;{q.trim()}&rdquo;.</p><p className="mt-1 dim">Try their surname alone, their company, or the last four digits of their phone. If they really aren&apos;t listed, use &ldquo;Not on the list&rdquo;.</p></div>}
        {found.length > 0 && <ul className="card rows overflow-hidden">{found.map(({ guest: g, why }) => (
          <li key={g.id}><button type="button" onClick={() => setChosen(g)} className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 text-left hover:bg-(--wash) sm:px-5">
            <span className="text-lg font-semibold leading-tight">{g.name}</span><CategoryChip g={g} />
            <span className="dim">{g.company}{why !== "Name" && <> · <span className="font-medium text-(--ink)">{why}</span></>}</span><span className="justify-self-end text-sm font-semibold">{status(g)}</span>
          </button></li>
        ))}</ul>}
        {found.length > 1 && new Set(found.map((f) => f.guest.name)).size < found.length && <p className="mt-3 flex gap-2 font-semibold"><CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />Some guests share a name. Check the company before you choose.</p>}
      </div>
    </div>
  );
}

function WalkIn({ state, door }: { state: State; door: DoorId }) {
  const [errors, setErrors] = useState<Record<string, string>>({}), [sent, setSent] = useState("");
  const mine = reviews(state).filter((r) => r.kind === "walk-in" && r.door === door);
  const field = (id: string, label: string, hint: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => <div><label htmlFor={`w-${id}`} className="name">{label}</label><input id={`w-${id}`} name={id} className="field" aria-invalid={!!errors[id]} aria-describedby={`w-${id}-hint`} {...props} /><p id={`w-${id}-hint`} className={`mt-1.5 text-sm ${errors[id] ? "error" : "dim"}`}>{errors[id] ?? hint}</p></div>;
  return (
    <div className="grid gap-6">
      <form noValidate className="card grid gap-5 p-5 sm:p-7" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, d = new FormData(f), get = (k: string) => String(d.get(k) ?? ""); const r = attempt((s) => requestWalkIn(s, door, { name: get("name"), company: get("company"), host: get("host"), phone: get("phone") })); if (r.ok) { setErrors({}); setSent(get("name").trim()); f.reset(); } else { setErrors(r.errors); setSent(""); (f.querySelector(`#w-${Object.keys(r.errors)[0]}`) as HTMLElement | null)?.focus(); } }}>
        <div><h2 className="text-2xl">Someone who isn&apos;t on the list</h2><p className="mt-2 dim">You can&apos;t let them in from here. A supervisor decides, and you&apos;ll see the answer below.</p></div>
        {field("name", "Full name", "As it appears on their ID.", { autoComplete: "off" })}
        {field("company", "Company (if any)", "Leave empty if they're a private guest.", { autoComplete: "off" })}
        {field("host", "Who invited them?", "A name, a company or a table number helps the supervisor check.", { autoComplete: "off" })}
        {field("phone", "Phone (if they'll give one)", "Only used tonight, to reach them about this request.", { inputMode: "tel", autoComplete: "off" })}
        <button className="btn justify-self-start"><UserPlus className="size-5" aria-hidden="true" />Send to a supervisor</button>
        {sent && <p role="status" className="font-semibold text-(--go)">Sent. Ask {sent.split(" ")[0]} to wait to one side while a supervisor checks.</p>}
      </form>
      {mine.length > 0 && <div><h3 className="label">Requests from this door</h3><ul className="card rows mt-2">{mine.map((r) => <li key={r.id} className="px-4 py-3.5 sm:px-5"><p className="flex flex-wrap items-baseline justify-between gap-x-4"><b className="text-lg">{r.person?.name}</b><span className="state" data-s={!r.done ? "warn" : r.done.outcome === "approve" ? "good" : "bad"}>{!r.done ? "Waiting for a supervisor" : r.done.outcome === "approve" ? "Approved, let them in" : "Declined"}</span></p><p className="dim">{r.done?.note || r.person?.host} · {clockText(r.done?.at ?? r.at)}</p></li>)}</ul></div>}
    </div>
  );
}

export function Station() {
  const ready = useReady(), state = useDemo(), { door } = useDevice(), online = useConnection();
  const [tab, setTab] = useState<"scan" | "find" | "walk">("scan"), [shown, setShown] = useState<Shown | null>(null), [flash, setFlash] = useState("");
  const pin = usePin(), reason = useReason(), who = teamName(door), count = useRef(0);

  const show = useCallback((verdict: Verdict) => { setShown({ verdict, id: ++count.current }); setTab("scan"); buzz(verdict.kind === "admit" ? 60 : [90, 60, 90]); }, []);
  const onRead = useCallback((text: string) => { const r = scan(read(), door, text, who); update(() => r.state); show(r.result); }, [door, who, show]);
  const next = useCallback(() => setShown(null), []), open = useCallback((t: "find" | "walk") => setTab(t), []);
  // The concept panel "holds up" a pass by sending its text here, exactly as the camera would.
  useEffect(() => {
    const on = (e: Event) => onRead((e as CustomEvent<string>).detail);
    addEventListener("ep-present", on);
    const kept = sessionStorage.getItem("ep-present");
    if (kept) { sessionStorage.removeItem("ep-present"); onRead(kept); }
    // Links from outside can open on a particular moment: /entrypoint/door?show=vip, ?door=vip-1&show=guest, ?tab=find.
    const q = new URLSearchParams(location.search), at = q.get("door") as DoorId | null, pass = passes.find((p) => p.key === q.get("show")), to = q.get("tab");
    if (at && doorIds.includes(at) && at !== door) setDevice({ door: at });
    else if (pass || to || at) {
      history.replaceState(null, "", location.pathname);
      if (pass) onRead(pass.text); else if (to === "find" || to === "walk") queueMicrotask(() => open(to));
    }
    return () => removeEventListener("ep-present", on);
  }, [onRead, open, door]);
  // If this device really loses its connection, the door carries on from its own copy and catches up afterwards.
  const off = ready && isOffline(state, door), was = useRef(false);
  useEffect(() => { if (!online) update((s) => goOffline(s, door)); else if (read().cuts[door] !== undefined && was.current) { const r = reconnect(read(), door); update(() => r.state); } was.current = !online; }, [online, door]);
  const queued = ready ? waiting(state, door) : 0, before = useRef({ off: false, queued: 0 });
  useEffect(() => {
    if (before.current.off && !off) { const flagged = reviews(read()).filter((r) => r.kind === "conflict" && !r.done && r.door === door && r.at >= read().clock - 0.3).length; setFlash(`Signal's back. ${before.current.queued} saved ${before.current.queued === 1 ? "scan" : "scans"} sent${flagged ? `, ${flagged} flagged for a supervisor` : ""}.`); }
    before.current = { off, queued };
  }, [off, queued, door]);
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(""), 9000); return () => clearTimeout(t); }, [flash]);

  if (!ready) return <><TopBar /><main id="main" tabIndex={-1} className="page grow py-10"><p className="dim">Opening the door…</p></main></>;
  const sum = summary(state), here = sum.doors.find((d) => d.id === door)!, list = recent(state, door, 8), g = shown && "guest" in shown.verdict ? shown.verdict.guest : null;
  const takeBack = (e: Entry) => pin.ask(() => reason.ask({ title: "Take back this check-in", about: `${guestOf(state, e.guest)?.name ?? "This guest"} will go back to "not here yet", and the change is recorded with the supervisor's name.`, action: "Take it back", run: (why) => { const r = attempt((s) => undo(s, e.id, supervisorName, why)); if (!r.ok) return r.error; setShown(null); setFlash("Check-in taken back."); return null; } }));
  const tabs = [["scan", "Scan", Camera], ["find", "Find guest", Search], ["walk", "Not listed", UserPlus]] as const;
  return (
    <>
      <TopBar />
      <main id="main" tabIndex={-1} className="@container page grow py-5 sm:py-7"><div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] @4xl:gap-9">
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="label">You&apos;re working</p><h1 className="mt-0.5 text-[1.7rem] sm:text-3xl">{doors[door].name}</h1></div>
            <p className="signal" data-off={off ? "" : undefined} role="status">{off ? <WifiOff className="size-4" aria-hidden="true" /> : <span className="dot" />}{off ? `No signal · ${queued} saved here` : "Connected"}</p>
          </div>
          {flash && <p role="status" className="rounded-xl bg-(--ink) px-4 py-3 font-semibold text-(--paper)">{flash}</p>}
          {shown ? <Result shown={shown} door={door} state={state} onNext={next} onFind={() => { setShown(null); setTab("find"); }} onUndo={takeBack}
            onCall={() => { update((s) => callSupervisor(s, door, "repeat", shown.verdict.kind === "cancelled" ? `${g?.name} arrived with a cancelled pass.` : `${g?.name}'s pass was shown again after it had been used.`, g?.id)); setShown({ ...shown, called: true }); }}
            onOverride={() => pin.ask(() => reason.ask({ title: `Let ${g?.name} in here?`, about: `Their pass doesn't cover the ${zones[doors[door].zone].name.toLowerCase()}. Your name and the reason are recorded.`, action: "Let them in", run: (why) => { const r = attempt((s) => override(s, door, g!.id, supervisorName, why)); if (!r.ok) return r.error; show(r.result); return null; } }))} /> : (
            <>
              <div className="tabs" role="tablist" aria-label="Ways to check someone in">{tabs.map(([id, name, Icon]) => <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls="panel" className="tab" onClick={() => setTab(id)}><Icon className="size-5 max-[26rem]:hidden" aria-hidden="true" />{name}</button>)}</div>
              <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
                {tab === "scan" && <Scanner onRead={onRead} />}
                {tab === "find" && <Finder state={state} door={door} onPick={(guest) => { const r = admit(read(), door, guest.id, who, "search"); update(() => r.state); show(r.result); }} />}
                {tab === "walk" && <WalkIn state={state} door={door} />}
              </div>
            </>
          )}
        </div>

        <aside className="grid gap-5" aria-label="This door">
          {off && <div className="rounded-2xl bg-(--wait) p-5 text-black"><h2 className="flex items-center gap-2.5 text-xl"><WifiOff className="size-5" aria-hidden="true" />This door has no signal</h2><p className="mt-2 leading-snug">Keep going. It&apos;s working from the guest list as it was at {clockText(here.since ?? state.clock)}, and it still catches a pass used twice here.</p><p className="mt-2 leading-snug">It can&apos;t see the other doors, so a pass could be let in at two of them. When the signal returns, any that were are sent to a supervisor.</p></div>}
          <div className="card grid grid-cols-2">
            <div className="p-5"><p className="label">Let in at this door</p><p className="figure mt-2 text-5xl">{(here.count + queued).toLocaleString("en-GB")}</p></div>
            <div className="border-l border-(--line) p-5"><p className="label">In the building</p><p className="figure mt-2 text-5xl">{sum.here.toLocaleString("en-GB")}</p><p className="mt-1 text-sm dim">of {sum.invited.toLocaleString("en-GB")} invited</p></div>
          </div>
          <div>
            <h2 className="label">Latest at this door</h2>
            {list.length ? <ul className="card rows mt-2">{list.map((e) => { const p = state.added.find((x) => x.id === e.guest), gone = state.undone[e.id]; return (
              <li key={e.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 px-4 py-2.5">
                <span className="mono text-sm dim">{clockText(e.at)}</span>
                <span className={`min-w-0 truncate font-semibold ${gone ? "line-through opacity-60" : ""}`}><Name id={e.guest} extra={p} /></span>
                <span className="text-right text-sm dim">{gone ? "Taken back" : e.offline && off ? "Saved here" : how[e.how]}{!gone && e.by.startsWith("Door team,") && <button type="button" className="link ml-3" onClick={() => takeBack(e)}>Undo<span className="sr-only"> this check-in</span></button>}</span>
              </li>); })}</ul> : <p className="card mt-2 p-5 dim">Nobody has come through this door yet.</p>}
          </div>
          <div><label htmlFor="door" className="name">Move this device to another door</label><select id="door" className="field" value={door} onChange={(e) => { setDevice({ door: e.target.value as DoorId }); setShown(null); }}>{doorIds.map((id) => <option key={id} value={id}>{doors[id].name}{state.clock < zones[doors[id].zone].opens ? ` (opens ${clockText(zones[doors[id].zone].opens)})` : ""}</option>)}</select><p className="mt-1.5 text-sm dim">{categories.guest.name} passes cover the main entrance and the awards hall. The VIP lounge and after-party need the right pass.</p></div>
        </aside>
      </div></main>
      {pin.element}{reason.element}
    </>
  );
}

function Name({ id, extra }: { id: string; extra?: Guest }) { const s = useDemo(); return <>{(extra ?? guestOf(s, id))?.name ?? "Guest"}</>; }
