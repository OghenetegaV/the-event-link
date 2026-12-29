"use client";
import { useRef, useState } from "react";
import { exhibitors } from "./data";
import { MODEL_LIMIT, checkModel, editProfile, editSummary, engagement, exhibit, maker, reply, shown, submitModel, suggestedReply, undoEdits } from "./logic";
import { DEMO_EXHIBITOR, ago, count, type Enquiry } from "./model";
import { attempt, setDesk, update, useDemo, useDesk, useReady } from "./store";
import { Field, PageHead, Picture, flash } from "./ui";

function Gate() {
  const me = exhibitors.find((x) => x.id === DEMO_EXHIBITOR)!, [email, setEmail] = useState(me.email), [err, setErr] = useState("");
  const go = (e: React.FormEvent) => {
    e.preventDefault(); const t = email.trim().toLowerCase();
    if (t === me.email) { setDesk(true); flash(`Signed in. Welcome back, ${me.name}.`); }
    else if (exhibitors.some((x) => x.email === t)) setErr("That studio's desk isn't open yet. Desks open as each studio finishes setting up.");
    else setErr("We don't have a studio with that email. Use the one on your exhibitor agreement.");
  };
  return (
    <>
      <PageHead kicker="For exhibitors" title="Exhibitor desk">Edit your page, answer visitors and see how your work is doing.</PageHead>
      <section className="wrap pb-24"><form onSubmit={go} noValidate className="grid max-w-[30rem] gap-4 border-[1.5px] border-(--ink) bg-(--white) p-6">
        <Field label="Studio email" hint="The address on your exhibitor agreement." error={err}>{(p) => <input {...p} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
        <p><button type="submit" className="btn">Sign in</button></p>
      </form></section>
    </>
  );
}

function Answer({ e }: { e: Enquiry }) {
  const [text, setText] = useState(""), [err, setErr] = useState(""), x = exhibit(e.exhibit)!;
  const send = (ev: React.FormEvent) => { ev.preventDefault(); const r = attempt((st) => reply(st, e.id, text)); if (r.ok) flash(r.note ?? "Sent."); else setErr(r.error); };
  return (
    <li className="border-[1.5px] border-(--ink) bg-(--white) p-5">
      <p className="flex flex-wrap items-center justify-between gap-3"><span className="mono">About {x.title} · {ago(e.at)}</span><span className={`mono badge ${e.reply ? "" : "live"}`}>{e.reply ? "Answered" : "Needs a reply"}</span></p>
      <p className="title mt-3 text-[1.25rem]">{e.name}</p><p className="mono muted">{e.email}</p>
      <p className="mt-3">“{e.message}”</p>
      {e.reply ? <div className="mt-4 border-l-4 border-(--ink) pl-4"><p>{e.reply.text}</p><p className="mono muted mt-1.5">You · {ago(e.reply.at)}</p></div> : (
        <form onSubmit={send} noValidate className="mt-4 grid gap-3">
          <Field label={`Reply to ${e.name.split(" ")[0]}`} error={err}>{(p) => <textarea {...p} className="min-h-28!" value={text} onChange={(ev) => setText(ev.target.value)} />}</Field>
          <p className="flex flex-wrap gap-2"><button type="submit" className="btn small">Send reply</button><button type="button" className="btn small line" onClick={() => { setText(suggestedReply); setErr(""); }}>Use my saved reply</button></p>
        </form>
      )}
    </li>
  );
}

function Piece({ id }: { id: string }) {
  const s = useDemo(), raw = exhibit(id)!, x = shown(s, raw), [text, setText] = useState(x.summary), [err, setErr] = useState(""), [bad, setBad] = useState(""), file = useRef<HTMLInputElement>(null), model = s.edits.model?.[id];
  const save = (e: React.FormEvent) => { e.preventDefault(); const r = attempt((st) => editSummary(st, id, text)); if (r.ok) { setErr(""); flash(r.note ?? "Published."); } else setErr(r.error); };
  const pick = (f?: File) => { if (!f) return; const problem = checkModel(f); if (problem) { setBad(problem); if (file.current) file.current.value = ""; return; } const r = attempt((st) => submitModel(st, id, { name: f.name, size: f.size })); if (r.ok) { setBad(""); flash(r.note ?? "Received."); } else setBad(r.error); };
  return (
    <li className="grid gap-6 border-[1.5px] border-(--ink) bg-(--white) p-5 *:min-w-0 md:grid-cols-[10rem_1fr]">
      <div className="aspect-square w-full max-w-40 overflow-hidden [&_img]:size-full [&_img]:object-cover"><Picture x={raw} sizes="160px" /></div>
      <div className="grid gap-6 *:min-w-0">
        <form onSubmit={save} noValidate className="grid gap-3 *:min-w-0">
          <h3 className="title text-[1.5rem]">{x.title}</h3>
          <Field label="One-line description" hint={`${text.trim().length} of 120. Shown on cards and in search.`} error={err}>{(p) => <input {...p} type="text" value={text} onChange={(e) => setText(e.target.value)} />}</Field>
          <p><button type="submit" className="btn small" disabled={text.trim() === x.summary}>Publish</button></p>
        </form>
        <div className="rule pt-5">
          <h4 className="font-semibold">3D model</h4>
          {model ? <p className="mt-2"><span className="mono badge">In review</span> <span className="ml-2">{model.name}, {(model.size / 1048576).toFixed(1)} MB. The curators check every model before it goes on show, usually within a day. The current one stays up until then.</span></p> : <p className="mt-1 text-[0.9375rem]">On show now: the model made with the curators in April.</p>}
          <div className="fld mt-3"><label htmlFor={`m-${id}`}>Send a new model</label><p id={`m-${id}-h`} className="hint">A .glb file up to {MODEL_LIMIT / 1048576} MB, so it opens quickly on a phone.</p><input ref={file} id={`m-${id}`} type="file" accept=".glb,.gltf,model/gltf-binary" aria-describedby={`m-${id}-h${bad ? ` m-${id}-e` : ""}`} aria-invalid={bad ? true : undefined} className="w-full min-w-0 max-w-full text-[0.9375rem] file:mr-3 file:min-h-[2.375rem] file:rounded-full file:border-[1.5px] file:border-solid file:border-(--ink) file:bg-transparent file:px-4 file:font-semibold" onChange={(e) => pick(e.target.files?.[0])} />{bad && <p id={`m-${id}-e`} className="err" role="alert">{bad}</p>}</div>
        </div>
      </div>
    </li>
  );
}

function ProfileForm() {
  const s = useDemo(), m = maker(s, DEMO_EXHIBITOR), [v, setV] = useState({ tagline: m.tagline, about: m.about, site: m.site, email: m.email }), [err, setErr] = useState<{ field?: string; text: string } | null>(null), form = useRef<HTMLFormElement>(null);
  const save = (e: React.FormEvent) => { e.preventDefault(); const r = attempt((st) => editProfile(st, v)); if (r.ok) { setErr(null); flash(r.note ?? "Published."); } else { setErr({ field: r.field, text: r.error }); requestAnimationFrame(() => (form.current?.querySelector("[aria-invalid='true']") as HTMLElement | null)?.focus()); } };
  const at = (f: string) => (err?.field === f ? err.text : undefined);
  return (
    <form ref={form} onSubmit={save} noValidate className="grid max-w-[44rem] gap-5">
      <Field label="The line under your name" hint={`${v.tagline.trim().length} of 90`} error={at("tagline")}>{(p) => <input {...p} type="text" value={v.tagline} onChange={(e) => setV({ ...v, tagline: e.target.value })} />}</Field>
      <Field label="About the studio" hint={`${v.about.trim().length} of 600`} error={at("about")}>{(p) => <textarea {...p} value={v.about} onChange={(e) => setV({ ...v, about: e.target.value })} />}</Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Website" error={at("site")}>{(p) => <input {...p} type="url" inputMode="url" autoComplete="url" value={v.site} onChange={(e) => setV({ ...v, site: e.target.value })} />}</Field>
        <Field label="Email for enquiries" error={at("email")}>{(p) => <input {...p} type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />}</Field>
      </div>
      <p className="flex flex-wrap gap-2"><button type="submit" className="btn">Publish changes</button>{Object.keys(s.edits).some((k) => k !== "model") && <button type="button" className="btn line" onClick={() => { update(undoEdits); flash("Back to the page as the curators first published it. Reload to see the original text in these boxes."); }}>Go back to the original</button>}</p>
    </form>
  );
}

export function Desk() {
  const s = useDemo(), ready = useReady(), open = useDesk();
  if (!ready) return <PageHead kicker="For exhibitors" title="Exhibitor desk" />;
  if (!open) return <Gate />;
  const m = maker(s, DEMO_EXHIBITOR), e = engagement(s, DEMO_EXHIBITOR), waiting = e.inbox.filter((x) => !x.reply).length;
  return (
    <>
      <PageHead kicker={`Exhibitor desk · ${m.city}, ${m.country}`} title={m.name}><button type="button" className="link text-[1rem] font-semibold" onClick={() => { setDesk(false); flash("Signed out of the desk."); }}>Sign out</button></PageHead>
      <section className="wrap pb-14" aria-labelledby="num-h">
        <h2 id="num-h" className="sr-only">How your work is doing</h2>
        <dl className="grid gap-1.5 sm:grid-cols-3">{([[count(e.views), "views of your work"], [count(e.saves), "times saved"], [String(e.inbox.length), e.inbox.length === 1 ? "enquiry" : "enquiries"]] as const).map(([n, t]) => <div key={t} className="bg-(--white) p-5"><dt className="display text-[clamp(2.6rem,6vw,4.5rem)]">{n}</dt><dd className="mt-1 font-medium">{t}</dd></div>)}</dl>
        <div className="mt-1.5 overflow-x-auto bg-(--white) p-5" tabIndex={0} role="region" aria-label="Numbers for each exhibit"><table className="w-full min-w-[26rem] text-left"><caption className="sr-only">Views, saves and enquiries for each exhibit since the exhibition opened</caption><thead><tr className="mono"><th scope="col" className="pb-2 font-medium">Exhibit</th><th scope="col" className="pb-2 text-right font-medium">Views</th><th scope="col" className="pb-2 text-right font-medium">Saved</th><th scope="col" className="pb-2 text-right font-medium">Enquiries</th></tr></thead><tbody>{e.rows.map((r) => <tr key={r.exhibit.id} className="rule"><th scope="row" className="py-3 font-semibold">{r.exhibit.title}</th><td className="py-3 text-right tabular-nums">{count(r.views)}</td><td className="py-3 text-right tabular-nums">{count(r.saves)}</td><td className="py-3 text-right tabular-nums">{r.enquiries.length}</td></tr>)}</tbody></table></div>
        <p className="mono muted mt-3">Counted since the doors opened on 4 May. Visitors are counted, never named, unless they write to you.</p>
      </section>
      <section className="rule" aria-labelledby="inbox-h"><div className="wrap py-14">
        <h2 id="inbox-h" className="display text-[clamp(1.9rem,4.5vw,3.4rem)]">Enquiries {waiting > 0 && <span className="mono badge live align-middle">{waiting} to answer</span>}</h2>
        {e.inbox.length ? <ul className="mt-6 grid gap-1.5 lg:grid-cols-2">{e.inbox.map((x) => <Answer key={x.id} e={x} />)}</ul> : <p className="rule mt-5 max-w-[42rem] pt-5">No enquiries yet. When a visitor writes from one of your exhibits, the message arrives here and at {m.email}.</p>}
      </div></section>
      <section className="rule" aria-labelledby="work-h"><div className="wrap py-14"><h2 id="work-h" className="display text-[clamp(1.9rem,4.5vw,3.4rem)]">Your exhibits</h2><ul className="mt-6 grid gap-1.5">{e.rows.map((r) => <Piece key={r.exhibit.id} id={r.exhibit.id} />)}</ul></div></section>
      <section className="rule" aria-labelledby="page-h"><div className="wrap grid gap-8 py-14 lg:grid-cols-[1fr_1.6fr]"><div><h2 id="page-h" className="display text-[clamp(1.9rem,4.5vw,3.4rem)]">Your page</h2><p className="mt-3 max-w-[24rem]">What visitors read about the studio beside each of your exhibits. Changes are live as soon as you publish.</p></div><ProfileForm /></div></section>
    </>
  );
}
