"use client";
import { FileWarning, MapPinOff, Megaphone } from "lucide-react";
import { useState } from "react";
import { act, assignRoom, freeRooms, speaker } from "./logic";
import { access, event, first, minutes, people, roomIds, rooms, stamp, statuses, type Room, type Session, type State } from "./model";
import { Drawer, Loading, Meter, NoAccess, PageHead, count, run, useOpen, useSeat } from "./ui";

const FROM = 9 * 60, TO = 22.5 * 60, PX = 1.15;
const flagOf = (s: State, x: Session) => (!x.room ? "No room" : x.change && !x.change.told ? "Time changed" : x.speakers.some((p) => speaker(s, p).slides === "missing") ? "Slides missing" : "");

function Detail({ x, s }: { x: Session; s: State }) {
  const { role } = useSeat(), edit = access(role, "programme") === "edit", free = freeRooms(s, x), seats = x.room ? rooms[x.room].seats : 0;
  return (
    <>
      <p className="label">{x.kind} / {event.days[x.day]}</p>
      <h2 className="serif mt-2 text-[2rem]">{x.title}</h2>
      <p className="num mt-2 text-[0.9375rem]">{minutes(x.start)} to {minutes(x.end)}{x.room ? `, ${rooms[x.room].name}` : ""}</p>
      {x.change && <div className="mt-4 rounded-lg bg-(--watch-bg) p-3.5 text-(--watch)"><p className="flex gap-2"><Megaphone className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><span>{first(x.change.by)} moved this from <b>{x.change.was}</b> to <b>{minutes(x.start)}</b> on {stamp(x.change.at)}. {x.change.told ? "The stage crew, shuttles and interpreters have been told." : "The stage crew, shuttles and interpreters haven't been told yet."}</span></p>{!x.change.told && edit && <button type="button" className="btn mt-3" onClick={() => run((st) => act(st, { kind: "told", session: x.id }, role), "Recorded. The alert is cleared.")}>The teams have been told</button>}</div>}

      <h3 className="label mt-7">Room</h3>
      {edit ? <><label htmlFor="room" className="sr-only">Room</label><select id="room" className="field mt-2" value={x.room ?? ""} onChange={(e) => run((st) => assignRoom(st, x.id, (e.target.value || null) as Room | null, role), "Moved. Everyone's schedule shows the new room.")}><option value="">No room yet</option>{roomIds.map((r) => <option key={r} value={r}>{rooms[r].name}, {count(rooms[r].seats)} seats{r !== x.room && !free.includes(r) ? " (in use then)" : ""}</option>)}</select></> : <p className="mt-2">{x.room ? rooms[x.room].name : "Not decided yet"}</p>}
      {x.room ? <div className="mt-3"><p className="flex justify-between text-[0.8125rem]"><span>{count(x.expected)} expected</span><span className="dim">{count(seats)} seats</span></p><div className="mt-1.5"><Meter value={x.expected} of={seats} tone={x.expected > seats ? "act" : x.expected > seats * 0.95 ? "watch" : undefined} label={`${x.expected} expected in ${seats} seats`} /></div>{x.expected > seats && <p className="error mt-2 text-[0.875rem]">{count(x.expected - seats)} more people are expected than the room seats.</p>}</div>
        : <p className="mt-3 flex gap-2 rounded-lg bg-(--watch-bg) p-3.5 text-(--watch)"><MapPinOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{count(x.expected)} people are expected. {free.filter((r) => rooms[r].seats >= x.expected).length ? `${free.filter((r) => rooms[r].seats >= x.expected).map((r) => rooms[r].name).join(" and ")} is free then and big enough.` : "No free room is big enough at that time."}</p>}

      {x.speakers.length > 0 && <><h3 className="label mt-7">Speakers</h3><ul className="rows mt-2 rounded-lg border border-(--line)">{x.speakers.map((id) => { const p = speaker(s, id); return (
        <li key={id} className="px-3.5 py-3"><p className="flex flex-wrap items-center gap-x-3 gap-y-1"><b className="font-semibold">{p.name}</b><span className="pill ml-auto" data-tone={p.slides === "received" ? "clear" : "act"}>{p.slides === "received" ? "Slides in" : "Slides missing"}</span></p><p className="dim text-[0.8125rem]">{p.role}. Arrives {stamp(p.arrives)}.</p>
          {p.slides === "missing" && edit && <button type="button" className="btn line mt-2.5" onClick={() => run((st) => act(st, { kind: "slides", speaker: p.id }, role), "Recorded. The rehearsal can go ahead.")}>Slides received</button>}</li>
      ); })}</ul></>}
      {(x.needs?.length ?? 0) > 0 && <><h3 className="label mt-7">Has to be ready first</h3><ul className="rows mt-2 rounded-lg border border-(--line)">{x.needs!.map((id) => { const t = s.tasks.find((o) => o.id === id); return t && <li key={id} className="flex items-center gap-3 px-3.5 py-2.5"><span className="dot" data-tone={t.status === "done" ? "clear" : t.status === "blocked" || t.due < s.now ? "act" : "watch"} /><span className="min-w-0 grow">{t.title}</span><span className="dim shrink-0 text-[0.8125rem]">{statuses[t.status]}, {people[t.owner].name.split(" ")[0]}</span></li>; })}</ul></>}
      {!edit && <p className="dim mt-7 text-[0.8125rem]">You can read the programme but not change it.</p>}
    </>
  );
}

export function Programme() {
  const { ready, state: s, role } = useSeat(), [day, setDay] = useState<0 | 1 | 2>(0), [open, setOpen] = useOpen();
  if (!ready) return <Loading />;
  if (!access(role, "programme")) return <NoAccess area="programme" />;
  const picked = s.sessions.find((x) => x.id === open), today = s.sessions.filter((x) => x.day === day && !x.cancelled), cols: (Room | null)[] = [...roomIds, null], hours = Array.from({ length: Math.ceil((TO - FROM) / 60) }, (_, i) => FROM + i * 60);
  const flagged = s.sessions.filter((x) => !x.cancelled && flagOf(s, x)), full = access(role, "programme") === "edit";
  return (
    <>
      <PageHead title="Programme" aside={<div className="tabs max-w-full flex-wrap" role="group" aria-label="Day">{event.days.map((d, i) => <button key={d} type="button" className="tab" aria-pressed={day === i} onClick={() => setDay(i as 0 | 1 | 2)}><span className="sm:hidden">{d.slice(0, 3)}</span><span className="max-sm:hidden">{d.split(" ")[0]}</span><span className="num dim font-normal">{d.split(" ")[1]}</span></button>)}</div>}>
        {s.sessions.length} sessions in three rooms over three days.{full && flagged.length ? ` ${flagged.length} need attention.` : ""}
      </PageHead>
      {full && flagged.length > 0 && <ul className="mb-5 flex flex-wrap gap-2">{flagged.map((x) => <li key={x.id}><button type="button" className="pill min-h-9 cursor-pointer px-3 hover:brightness-95" data-tone="watch" onClick={() => { setDay(x.day); setOpen(x.id); }}><FileWarning className="size-3.5" aria-hidden="true" />{flagOf(s, x)}: {x.title.replace(/^.*?: /, "")}</button></li>)}</ul>}
      <div className="panel overflow-x-auto" tabIndex={0} role="region" aria-label="Programme by room">
        <div className="min-w-[46rem]">
          <div className="grid-day border-b border-(--line)">{[<span key="t" />, ...cols.map((r) => <p key={r ?? "none"} className="border-l border-(--line) px-3 py-3"><b className="block font-semibold">{r ? rooms[r].name : "No room yet"}</b><span className="dim text-[0.8125rem]">{r ? `${count(rooms[r].seats)} seats` : "Needs a decision"}</span></p>)]}</div>
          <div className="grid-day" style={{ height: (TO - FROM) * PX }}>
            <div className="relative">{hours.map((h) => <span key={h} className="num dim absolute right-2 -translate-y-1/2 text-[0.75rem]" style={{ top: (h - FROM) * PX }}>{h > FROM ? minutes(h) : ""}</span>)}</div>
            {cols.map((r) => (
              <div key={r ?? "none"} className="relative border-l border-(--line)" style={{ backgroundImage: "linear-gradient(to bottom, var(--line) 1px, transparent 1px)", backgroundSize: `100% ${60 * PX}px` }}>
                {today.filter((x) => x.room === r).map((x) => { const flag = full ? flagOf(s, x) : ""; return (
                  <button key={x.id} type="button" className="slot" data-kind={x.kind} data-flag={flag || undefined} style={{ top: (x.start - FROM) * PX + 2, height: (x.end - x.start) * PX - 4 }} onClick={() => setOpen(x.id)}>
                    <b className="block truncate font-semibold">{x.title}</b><span className="num dim block truncate text-[0.75rem]">{minutes(x.start)} to {minutes(x.end)}{flag ? `. ${flag}` : ""}</span>
                  </button>
                ); })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <section aria-labelledby="speakers" className="mt-8"><h2 id="speakers" className="head mb-3">Speakers</h2>
        <div className="panel overflow-x-auto"><table className="min-w-[40rem]"><thead><tr><th>Speaker</th><th>Sessions</th><th>Arrives</th><th>Slides</th></tr></thead>
          <tbody>{s.speakers.map((p) => { const theirs = s.sessions.filter((x) => !x.cancelled && x.speakers.includes(p.id)); return (
            <tr key={p.id}><td><b className="font-semibold">{p.name}</b><span className="dim block text-[0.8125rem]">{p.role}</span></td>
              <td>{theirs.map((x) => <button key={x.id} type="button" className="link block text-left" onClick={() => { setDay(x.day); setOpen(x.id); }}>{x.title.replace(/^.*?: /, "")}</button>)}</td>
              <td className="num whitespace-nowrap">{stamp(p.arrives)}</td><td><span className="pill" data-tone={p.slides === "received" ? "clear" : "act"}>{p.slides === "received" ? "Received" : "Missing"}</span></td></tr>
          ); })}</tbody></table></div>
      </section>
      <Drawer open={!!picked} onClose={() => setOpen(null)} label="Session">{picked && <Detail x={picked} s={s} />}</Drawer>
    </>
  );
}
