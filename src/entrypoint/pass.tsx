"use client";
import { Check, Download, MapPin, Sun, X } from "lucide-react";
import { useRef } from "react";
import { pretty, token } from "./guests";
import { everyone, ledger } from "./logic";
import { categories, clockText, doors, event, may, zoneIds, zones } from "./model";
import { useDemo, useReady } from "./store";
import { Mark, Qr } from "./ui";

/** The pass as the guest sees it: their name, one big code, and where to go. */
export function Pass({ code }: { code: string }) {
  const ready = useReady(), s = useDemo(), box = useRef<HTMLDivElement>(null);
  const g = (ready ? everyone(s) : []).find((x) => x.code === code.toUpperCase().replace(/[^A-Z0-9]/g, ""));
  if (!ready) return <main id="main" tabIndex={-1} className="grid grow place-items-center bg-[#0b0d10] p-6 text-white"><p>Opening your pass…</p></main>;
  if (!g) return <main id="main" tabIndex={-1} className="grid grow place-items-center bg-[#0b0d10] p-6 text-white"><div className="max-w-sm text-center"><Mark className="mx-auto size-12" /><h1 className="mt-6 text-3xl">We can&apos;t find that pass</h1><p className="mt-3 text-white/80">Check the link in your invitation email. On the night you can also give your name at any door, and the team will find you.</p><p className="mt-5 text-white/80">Help: <a className="link" href={`tel:${event.help.replace(/\s/g, "")}`}>{event.help}</a></p></div></main>;
  const dead = s.blocked[g.id]?.reason ?? g.cancelled, entry = ledger(s).find((e) => e.guest === g.id && e.zone === "main" && !s.undone[e.id]);
  const save = async () => {
    // Draws the pass as a picture, so it can sit in the phone's photos and open with no signal.
    const svg = box.current?.querySelector("svg.qr");
    if (!svg) return;
    const img = new Image(), c = document.createElement("canvas"), x = c.getContext("2d")!;
    c.width = 900; c.height = 1300;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    await img.decode();
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "#0b0d10"; x.fillRect(0, 0, c.width, 170);
    x.fillStyle = "#d7ff3f"; x.font = "700 44px system-ui, sans-serif"; x.fillText(`${event.name} ${event.year}`, 60, 105);
    x.fillStyle = "#0b0d10"; x.font = "800 64px system-ui, sans-serif"; x.fillText(g.name, 60, 290, 780);
    x.font = "500 34px system-ui, sans-serif"; x.fillText(`${categories[g.category].name} · ${g.company}`, 60, 345, 780);
    x.imageSmoothingEnabled = false; x.drawImage(img, 150, 410, 600, 600);
    x.font = "700 52px ui-monospace, monospace"; x.textAlign = "center"; x.fillText(pretty(g.code), 450, 1100);
    x.font = "500 30px system-ui, sans-serif"; x.fillText(`${event.date} · doors ${event.doors} · ${event.venue}`, 450, 1180, 800);
    const a = document.createElement("a"); a.download = `meridian-honours-pass-${g.code}.png`; a.href = c.toDataURL("image/png"); a.click();
  };
  return (
    <main id="main" tabIndex={-1} className="grow bg-[#0b0d10] px-4 py-6 sm:py-10" style={{ ["--wash" as string]: "#0b0d10" }}>
      <div className="mx-auto max-w-[26rem]">
        <p className="flex items-center gap-2.5 text-white"><Mark /><span className="font-bold">{event.name} <span className="text-(--lime)">{event.year}</span></span></p>
        <article ref={box} className="ticket mt-5 overflow-hidden" aria-label="Your pass">
          <div className={`flex items-center justify-between gap-3 px-6 py-3 ${g.category === "vip" ? "bg-[#f4c542]" : "bg-(--lime)"}`}><span className="label text-black!">{categories[g.category].name} pass</span><span className="label text-black!">Admits one</span></div>
          <div className="px-6 pb-5 pt-6"><h1 className="text-[2rem] leading-none">{g.name}</h1><p className="mt-2 text-[#565c53]">{g.company}{g.table && ` · ${g.table}`}</p></div>
          <div className="tear" />
          <div className="grid justify-items-center px-6 py-6">
            {dead ? <div className="grid aspect-square w-full max-w-64 place-items-center rounded-2xl bg-[#fbe9e7] p-6 text-center"><div><X className="mx-auto size-10 text-[#c4241b]" aria-hidden="true" /><p className="mt-3 text-lg font-bold">This pass no longer works</p><p className="mt-1 text-sm text-[#565c53]">{g.cancelled ? "It was replaced. Use the newest pass we sent you." : "Please speak to a supervisor at the door."}</p></div></div>
              : <Qr text={token(g.code)} className="w-full max-w-64" label={`QR code for ${g.name}'s pass`} />}
            <p className="mono mt-4 text-2xl font-bold tracking-[0.12em]">{pretty(g.code)}</p>
            {!dead && (entry ? <p role="status" className="mt-4 flex items-center gap-2 rounded-full bg-[#e3f5ea] px-4 py-2 font-semibold text-[#075f35]"><Check className="size-5" strokeWidth={3} aria-hidden="true" />You&apos;re in. Welcomed at {clockText(entry.at)}, {doors[entry.door].name.replace("Main entrance, ", "")}</p> : <p className="mt-4 flex items-center gap-2 text-sm text-[#565c53]"><Sun className="size-4" aria-hidden="true" />Turn your screen brightness up at the door</p>)}
          </div>
          <div className="tear" />
          <dl className="grid gap-4 px-6 py-6 text-[0.9375rem]">
            <div><dt className="label">When</dt><dd className="mt-1 font-semibold">{event.date}. Doors {event.doors}, ceremony 20:00.</dd></div>
            <div><dt className="label">Where</dt><dd className="mt-1 font-semibold">{event.venue}<span className="block font-normal text-[#565c53]">{event.address}</span></dd></div>
            <div><dt className="label">Your pass opens</dt><dd className="mt-1.5"><ul className="grid gap-1.5">{zoneIds.map((z) => <li key={z} className={`flex items-center gap-2 ${may(g, z) ? "font-semibold" : "text-[#565c53]"}`}>{may(g, z) ? <Check className="size-4 text-[#087a43]" strokeWidth={3} aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}{zones[z].name}{!may(g, z) && <span className="sr-only"> (not included)</span>}{may(g, z) && zones[z].opens > 0 && <span className="font-normal text-[#565c53]">from {clockText(zones[z].opens)}</span>}</li>)}</ul></dd></div>
            <div><dt className="label">Arriving</dt><dd className="mt-1">{g.category === "vip" ? "Use door A, where the team is expecting you." : g.category === "media" ? "Use door C. The press desk is just inside, on the left." : "Use any door at the main entrance. Have this code open before you reach the front."}{g.note?.includes("step-free") && " The step-free route is through door B."}</dd></div>
          </dl>
        </article>
        <div className="mt-5 grid gap-3 no-print">
          {!dead && <button type="button" className="btn lime w-full" onClick={save}><Download className="size-5" aria-hidden="true" />Save to my photos</button>}
          <a className="btn w-full border-white/40! bg-transparent! text-white!" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent("Victoria Island, Lagos")}`} target="_blank" rel="noreferrer"><MapPin className="size-5" aria-hidden="true" />Find the venue<span className="sr-only"> (opens a map in a new tab)</span></a>
        </div>
        <p className="mt-6 text-center text-sm leading-relaxed text-white/75">Lost your phone or can&apos;t open this on the night? Give your name at any door and bring ID.<br />Help line: <a className="link text-white" href={`tel:${event.help.replace(/\s/g, "")}`}>{event.help}</a></p>
        <p className="mt-3 text-center text-xs text-white/60">This pass is for {g.name.split(" ")[0]} only. If someone else uses it first, it won&apos;t open the door again.</p>
      </div>
    </main>
  );
}
