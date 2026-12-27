"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { download, when } from "../format";
import { dietOf, goingTo, guestName, list, remind, replaceLink, restoreReply, setNote, showCode, statusOf, tableName, toCsv, type Status } from "../logic";
import { stayName, type Invitation } from "../model";
import { ReplyForm } from "../reply-form";
import { as, update, useWedding } from "../store";
import { useDesk } from "./frame";

const labels: Record<Status, string> = { waiting: "Waiting", coming: "Coming", partly: "Some coming", declined: "Can't come" };
const tone: Record<Status, string> = { waiting: "bg-[#efe6cd] text-[#5a4a16]", coming: "bg-[#dfe9df] text-aloe", partly: "bg-[#dfe9df] text-aloe", declined: "bg-shell text-[#8a1f3b]" };
const Badge = ({ status }: { status: Status }) => <span className={`inline-block whitespace-nowrap px-2.5 py-0.5 text-sm font-semibold ${tone[status]}`}>{labels[status]}</span>;

export function Guests() {
  const state = useWedding();
  const { role, say } = useDesk();
  const params = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status | "help" | "">(params.get("show") === "help" ? "help" : "");
  const [group, setGroup] = useState("");
  const opened = state.invitations.find((i) => i.id === params.get("open"));
  const words = search.trim().toLowerCase();
  const shown = state.invitations.filter((i) =>
    (!words || [i.household, ...i.guests.map((g) => guestName(i, g)), ...(role === "planner" ? [i.email] : [])].join(" ").toLowerCase().includes(words)) &&
    (!status || (status === "help" ? i.reply?.travel.stay === "help" : status === "coming" ? ["coming", "partly"].includes(statusOf(i)) : statusOf(i) === status)) &&
    (!group || i.group === group));
  const href = (id?: string) => `/ever-after/planner/guests${id ? `?open=${id}` : ""}`;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="h2">Guests</h1>
        <button type="button" className="btn small quiet" onClick={() => { download("amara-and-daniel-guests.csv", "text/csv;charset=utf-8", toCsv(state, role)); say(role === "planner" ? "Guest list downloaded. It contains private details, so store it carefully." : "Guest list downloaded, without private details."); }}>Download spreadsheet</button>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <label><span className="mb-1 block text-sm font-semibold">Find a guest</span><input type="search" className="input" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
        <label><span className="mb-1 block text-sm font-semibold">Reply</span><select className="input" value={status} onChange={(e) => setStatus(e.target.value as Status)}><option value="">All replies</option><option value="waiting">Waiting</option><option value="coming">Coming</option><option value="declined">Can&apos;t come</option><option value="help">Wants help with a room</option></select></label>
        <label><span className="mb-1 block text-sm font-semibold">Group</span><select className="input" value={group} onChange={(e) => setGroup(e.target.value)}><option value="">All groups</option>{[...new Set(state.invitations.map((i) => i.group))].map((g) => <option key={g}>{g}</option>)}</select></label>
      </div>
      <p role="status" className="mt-4 text-moss">{shown.length === state.invitations.length ? `${shown.length} households` : `${shown.length} of ${state.invitations.length} households`}</p>
      {shown.length === 0 ? (
        <p className="mt-6">Nobody matches that. <button type="button" className="link min-h-11" onClick={() => { setSearch(""); setStatus(""); setGroup(""); }}>Show everyone</button></p>
      ) : (
        <ul className="mt-2 border-b border-rule">
          {shown.map((i) => {
            const foods = [...new Set(i.guests.map((g) => dietOf(i.reply?.guests[g.id])).filter(Boolean))];
            const seats = [...new Set(i.guests.map((g) => g.table).filter(Boolean))].map((x) => tableName(x!));
            return (
              <li key={i.id} className="border-t border-rule">
                <Link href={href(i.id)} scroll={false} className="grid items-baseline gap-x-6 gap-y-1 py-3.5 hover:bg-white sm:grid-cols-[1.6fr_8.5rem_1fr_1.3fr] sm:px-3">
                  <span className="font-semibold">{i.household}<span className="block text-sm font-normal text-moss">{i.group}{i.events.length < 4 && `, invited to ${i.events.length === 1 ? "the ceremony only" : `${i.events.length} parts`}`}</span></span>
                  <span><Badge status={statusOf(i)} /></span>
                  <span className="text-moss">{seats.length ? `Table ${list(seats)}` : i.reply ? i.guests.some((g) => goingTo(i, g).includes("reception")) ? "No table yet" : "" : i.openedAt ? "Has opened it" : "Not opened yet"}</span>
                  <span className="text-moss first-letter:uppercase">{foods.join("; ")}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {opened && <Drawer key={opened.id} invitation={opened} close={() => router.replace(href(), { scroll: false })} />}
    </>
  );
}

function Drawer({ invitation: i, close }: { invitation: Invitation; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const { role, who, run, say } = useDesk();
  const { log } = useWedding();
  const [replying, setReplying] = useState(false);
  const [sure, setSure] = useState(false);
  const full = role === "planner";
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal(); }, []);
  const link = () => `${location.origin}/ever-after/i/${i.code}`;
  const mine = log.filter((l) => l.invitation === i.id).slice(0, 8);
  return (
    <dialog ref={box} className="drawer overflow-y-auto" aria-labelledby="who" onClose={close} onClick={(e) => e.target === e.currentTarget && box.current?.close()}>
      <div className="p-6 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <div><h2 id="who" className="h2">{i.household}</h2><p className="mt-2 flex flex-wrap items-center gap-3"><Badge status={statusOf(i)} /><span className="text-moss">{i.group}</span></p></div>
          <button type="button" className="link min-h-11" onClick={() => box.current?.close()}>Close</button>
        </div>
        {replying ? (
          <div className="mt-8"><p className="mb-6 bg-shell p-4">You&apos;re replying for {i.salutation}. The activity log will show that you did.</p><ReplyForm invitation={i} byPlanner onDone={() => { setReplying(false); say("Reply saved"); }} /><button type="button" className="link mt-4 min-h-11" onClick={() => setReplying(false)}>Cancel</button></div>
        ) : (
          <>
            <ul className="mt-8 border-b border-rule">
              {i.guests.map((g) => {
                const a = i.reply?.guests[g.id], going = goingTo(i, g);
                return (
                  <li key={g.id} className="border-t border-rule py-4">
                    <p className="font-semibold">{guestName(i, g)}{g.child && <span className="font-normal text-moss"> (child)</span>}</p>
                    <p>{!i.reply ? "Hasn't replied" : going.length ? `Coming to ${list(going.map((e) => ({ drinks: "drinks", ceremony: "the ceremony", reception: "dinner", brunch: "brunch" })[e]))}` : g.companion ? "Not bringing anyone" : "Can't come"}{g.table && `. Table ${tableName(g.table)}`}</p>
                    {a && dietOf(a) && <p>Food: {dietOf(a)}</p>}
                    {a?.access && (full ? <p className="mt-2 border-l-4 border-bloom bg-shell px-4 py-2"><strong>Private:</strong> {a.access}</p> : <p className="text-moss">Has a private note that only the planner can read</p>)}
                  </li>
                );
              })}
            </ul>
            {i.reply && <div className="mt-5 space-y-2"><p>Staying: {stayName(i.reply.travel.stay)}{i.reply.travel.shuttle && ", with shuttle seats"}</p>{i.reply.song && <p>Song: {i.reply.song}</p>}{i.reply.message && <blockquote className="hand pt-2 text-2xl">{i.reply.message}</blockquote>}</div>}
            {full && (
              <>
                <dl className="mt-7 space-y-1"><div><dt className="inline text-moss">Email: </dt><dd className="inline break-all">{i.email}</dd></div><div><dt className="inline text-moss">Phone: </dt><dd className="inline">{i.phone}</dd></div><div><dt className="inline text-moss">Code: </dt><dd className="inline tracking-wider">{showCode(i.code)}</dd></div></dl>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" className="btn small" onClick={() => setReplying(true)}>{i.reply ? "Change their reply" : "Reply for them"}</button>
                  {!i.reply && <button type="button" className="btn small quiet" onClick={() => run((s, c) => remind(s, [i.id], c), "Reminder sent")}>Send a reminder</button>}
                  <button type="button" className="btn small quiet" onClick={() => navigator.clipboard.writeText(link()).then(() => say("Link copied"), () => say(`Copy this link: ${link()}`))}>Copy their link</button>
                  {!sure && <button type="button" className="btn small quiet" onClick={() => setSure(true)}>Replace their link</button>}
                </div>
                {sure && <div className="mt-4 bg-shell p-4"><p>Their current link will stop working and a new one will be sent to {i.email}. Use this if the link was shared by mistake.</p><div className="mt-3 flex gap-3"><button type="button" className="btn small" onClick={() => { run((s, c) => replaceLink(s, i.id, c), "New link sent"); setSure(false); }}>Replace it</button><button type="button" className="btn small quiet" onClick={() => setSure(false)}>Keep the old one</button></div></div>}
                <label className="mt-8 block"><span className="font-semibold">Private note</span><textarea key={i.note} className="input mt-2" rows={2} defaultValue={i.note} onBlur={(e) => { const v = e.target.value; if (v.trim() !== i.note) { update((s) => setNote(s, i.id, v, as(who))); say("Note saved"); } }} /></label>
                {i.past.length > 0 && <><h3 className="h3 mt-8">Earlier replies</h3><ul className="mt-3 border-b border-rule">{i.past.map((p) => <li key={p.at} className="flex flex-wrap items-center justify-between gap-3 border-t border-rule py-3"><span>{when(p.at)}: {list(i.guests.filter((g) => p.guests[g.id]?.going?.length).map((g) => g.name || p.guests[g.id].name || "a guest")) || "nobody"} coming</span><button type="button" className="btn small quiet" onClick={() => run((s, c) => restoreReply(s, i.id, p.at, c))}>Put this back</button></li>)}</ul></>}
                <h3 className="h3 mt-8">History</h3>
                <ul className="mt-3 space-y-3">{mine.length === 0 && <li className="text-moss">Nothing yet, apart from the invitation being sent.</li>}{mine.map((l) => <li key={l.id}><p>{l.what}</p><p className="text-sm text-moss">{l.who}, {when(l.at)}</p></li>)}</ul>
              </>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
