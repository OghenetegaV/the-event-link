"use client";
import { Flag, Link2 } from "lucide-react";
import { useState } from "react";
import { assign, canChangeTask, downstream, nameOf, setStatus, tasksFor, waitingOn } from "./logic";
import { access, depts, fromNow, people, personIds, stamp, statuses, zones, type Dept, type Person, type State, type Status, type Task } from "./model";
import { Drawer, Face, Loading, Meter, NoAccess, PageHead, TaskPill, Who, run, taskTone, useOpen, useSeat } from "./ui";

const order: Status[] = ["blocked", "doing", "todo", "done"];
const dueText = (t: Task, now: number) => (t.status === "done" ? "Finished" : t.due < now ? `${fromNow(t.due, now)}` : `Due ${stamp(t.due)}`);

function Card({ t, s, onOpen }: { t: Task; s: State; onOpen: () => void }) {
  const wait = waitingOn(s, t).length, tone = taskTone(t, s.now);
  return (
    <button type="button" onClick={onOpen} className="panel block w-full p-3.5 text-left hover:border-[#c9c4b8]">
      <span className={`block font-semibold leading-snug ${t.status === "done" ? "dim" : ""}`}>{t.title}</span>
      <span className="mt-2.5 flex items-center gap-2 text-[0.8125rem]"><Face who={t.owner} size={22} /><span className="dim truncate">{people[t.owner].name.split(" ")[0]}</span>
        <span className={`ml-auto shrink-0 ${tone === "act" ? "font-semibold text-(--act)" : tone === "watch" ? "font-semibold text-(--watch)" : "dim"}`}>{dueText(t, s.now)}</span></span>
      {(t.critical || wait > 0) && t.status !== "done" && <span className="mt-2.5 flex flex-wrap gap-1.5">{t.critical && <span className="pill" data-tone="ink"><Flag className="size-3" aria-hidden="true" />Critical</span>}{wait > 0 && <span className="pill"><Link2 className="size-3" aria-hidden="true" />Waiting for {wait}</span>}</span>}
    </button>
  );
}

function Detail({ t, s, onOpen }: { t: Task; s: State; onOpen: (id: string) => void }) {
  const { role } = useSeat(), mine = canChangeTask(role, t), boss = access(role, "team") === "edit", wait = waitingOn(s, t), next = downstream(s, t.id), [why, setWhy] = useState<string | null>(null);
  const set = (status: Status) => status === "blocked" ? setWhy(t.note ?? "") : run((x) => setStatus(x, t.id, status, role), status === "done" ? "Finished. Anything that was waiting for it can start." : undefined);
  return (
    <>
      <p className="label">{t.dept}{t.zone ? ` / ${zones[t.zone].name}` : ""}</p>
      <h2 className="serif mt-2 text-[2rem]">{t.title}</h2>
      <p className="mt-3 flex flex-wrap items-center gap-2"><TaskPill t={t} now={s.now} />{t.critical && <span className="pill" data-tone="ink"><Flag className="size-3" aria-hidden="true" />Critical</span>}<span className="dim text-[0.8125rem]">Due {stamp(t.due)}{t.status !== "done" ? `, ${fromNow(t.due, s.now)}` : ""}. About {t.hours < 1 ? `${t.hours * 60} minutes` : `${t.hours} ${t.hours === 1 ? "hour" : "hours"}`} of work.</span></p>
      {t.why && <p className="mt-4 rounded-lg bg-(--soft) p-3.5 leading-relaxed">{t.why}</p>}
      {t.note && <p className="mt-4 border-l-2 border-(--line) pl-3.5"><span className="label block">Latest note</span>{t.note}</p>}
      {t.made && <p className="dim mt-4 text-[0.8125rem]">Added from a what-if: {t.made}</p>}

      <h3 className="label mt-7">Status</h3>
      {mine ? <div className="tabs mt-2 flex-wrap" role="group" aria-label="Status">{(["todo", "doing", "blocked", "done"] as Status[]).map((st) => <button key={st} type="button" className="tab" aria-pressed={t.status === st} onClick={() => set(st)}>{statuses[st]}</button>)}</div> : <p className="dim mt-2">Only {people[t.owner].name} and the people who manage this team can change it.</p>}
      {why !== null && <form className="mt-3" onSubmit={(e) => { e.preventDefault(); if (run((x) => setStatus(x, t.id, "blocked", role, why))) setWhy(null); }}><label className="name" htmlFor="why">What&apos;s blocking it?</label><input id="why" className="field" value={why} onChange={(e) => setWhy(e.target.value)} autoFocus /><p className="mt-2 flex gap-2"><button className="btn">Mark as blocked</button><button type="button" className="btn quiet" onClick={() => setWhy(null)}>Cancel</button></p></form>}

      <h3 className="label mt-7">Owner</h3>
      <div className="mt-2 flex flex-wrap items-center gap-3"><Who who={t.owner} size={34} />{boss && <><label htmlFor="owner" className="sr-only">Give this task to</label><select id="owner" className="field ml-auto w-auto" value={t.owner} onChange={(e) => run((x) => assign(x, t.id, e.target.value as Person, role), "Handed over. They'll see it on their list.")}>{personIds.map((p) => <option key={p} value={p}>{people[p].name}</option>)}</select></>}</div>

      {(t.after?.length ?? 0) > 0 && <><h3 className="label mt-7">Can&apos;t start until</h3><ul className="rows mt-2 rounded-lg border border-(--line)">{t.after!.map((id) => { const open = wait.includes(id), task = s.tasks.find((x) => x.id === id); return <li key={id} className="flex items-center gap-3 px-3.5 py-2.5"><span className="dot" data-tone={open ? "watch" : "clear"} />{task ? <button type="button" className="link text-left" onClick={() => onOpen(id)}>{task.title}</button> : <span>{nameOf(s, id)}</span>}<span className="dim ml-auto shrink-0 text-[0.8125rem]">{open ? (task ? statuses[task.status] : "Not here yet") : task ? "Done" : "On site"}</span></li>; })}</ul></>}
      {next.length > 0 && <><h3 className="label mt-7">Waiting for this</h3><ul className="rows mt-2 rounded-lg border border-(--line)">{next.slice(0, 6).map((n) => <li key={n.id} className="flex items-center gap-3 px-3.5 py-2.5"><button type="button" className="link text-left" onClick={() => onOpen(n.id)}>{n.title}</button><span className="dim ml-auto shrink-0 text-[0.8125rem]">{people[n.owner].name.split(" ")[0]}</span></li>)}</ul></>}
    </>
  );
}

export function Team() {
  const { ready, state: s, role } = useSeat(), [view, setView] = useState<"status" | "person">("status"), [dept, setDept] = useState<Dept | "all">("all"), [open, setOpen] = useOpen(), [all28, setAll28] = useState(false);
  if (!ready) return <Loading />;
  const acc = access(role, "team");
  if (!acc) return <NoAccess area="team" />;
  const all = tasksFor(s, role), shown = all.filter((t) => dept === "all" || t.dept === dept), picked = all.find((t) => t.id === open), left = shown.filter((t) => t.status !== "done");
  const owners = personIds.filter((p) => shown.some((t) => t.owner === p)), busiest = Math.max(1, ...owners.map((p) => shown.filter((t) => t.owner === p && t.status !== "done").reduce((n, t) => n + t.hours, 0)));
  return (
    <>
      <PageHead title="Team and tasks" aside={
        <div className="flex flex-wrap items-center gap-3">
          {acc === "edit" && <><label htmlFor="dept" className="sr-only">Department</label><select id="dept" className="field w-auto" value={dept} onChange={(e) => setDept(e.target.value as Dept | "all")}><option value="all">Every department</option>{depts.map((d) => <option key={d}>{d}</option>)}</select></>}
          <div className="tabs" role="group" aria-label="Arrange by"><button type="button" className="tab" aria-pressed={view === "status"} onClick={() => setView("status")}>By status</button><button type="button" className="tab" aria-pressed={view === "person"} onClick={() => setView("person")}>By person</button></div>
        </div>}>
        {acc === "own" ? `You see the tasks that are yours to look after: ${all.length} of them.` : `${left.length} open, ${left.filter((t) => t.due < s.now).length} late. Each task knows what it's waiting for and what's waiting for it.`}
      </PageHead>

      {view === "status" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {order.map((st) => { const list = shown.filter((t) => t.status === st).sort((a, b) => a.due - b.due); return (
            <section key={st} aria-labelledby={`col-${st}`} className="min-w-0"><h2 id={`col-${st}`} className="head mb-3 flex items-center gap-2"><span className="dot" data-tone={st === "blocked" ? "act" : st === "done" ? "clear" : st === "doing" ? "watch" : undefined} />{statuses[st]}<span className="num dim font-normal">{list.length}</span></h2>
              <div className="grid gap-2.5">{(st === "todo" && !all28 ? list.slice(0, 8) : list).map((t) => <Card key={t.id} t={t} s={s} onOpen={() => setOpen(t.id)} />)}{st === "todo" && list.length > 8 && <button type="button" className="btn line w-full" aria-expanded={all28} onClick={() => setAll28(!all28)}>{all28 ? "Show the next 8 only" : `Show all ${list.length}, soonest first`}</button>}{!list.length && <p className="dim rounded-xl border border-dashed border-[#cfcabd] p-4 text-[0.875rem]">{st === "blocked" ? "Nothing is blocked." : "Nothing here."}</p>}</div>
            </section>
          ); })}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {owners.map((p) => { const mine = shown.filter((t) => t.owner === p).sort((a, b) => a.due - b.due), todo = mine.filter((t) => t.status !== "done"), hours = todo.reduce((n, t) => n + t.hours, 0), late = todo.filter((t) => t.due < s.now).length; return (
            <section key={p} className="panel" aria-label={people[p].name}>
              <div className="flex items-center gap-4 p-4 pb-3"><Who who={p} size={38} /><p className="ml-auto shrink-0 text-right text-[0.8125rem] leading-tight"><b className="num block text-base font-semibold">{todo.length} open</b><span className={late ? "font-semibold text-(--act)" : "dim"}>{late ? `${late} late` : `${hours} h of work`}</span></p></div>
              <div className="px-4"><Meter value={hours} of={busiest} tone={late ? "act" : undefined} label={`${hours} hours of open work`} /></div>
              <ul className="rows mt-3 border-t border-(--line)">{mine.map((t) => <li key={t.id}><button type="button" className="row text-[0.875rem]" onClick={() => setOpen(t.id)}><span className="dot" data-tone={taskTone(t, s.now)} /><span className={`min-w-0 grow truncate ${t.status === "done" ? "dim line-through" : ""}`}>{t.title}</span><span className="dim shrink-0 text-[0.8125rem]">{dueText(t, s.now)}</span></button></li>)}</ul>
            </section>
          ); })}
        </div>
      )}
      <Drawer open={!!picked} onClose={() => setOpen(null)} label="Task">{picked && <Detail key={picked.id} t={picked} s={s} onOpen={setOpen} />}</Drawer>
    </>
  );
}
