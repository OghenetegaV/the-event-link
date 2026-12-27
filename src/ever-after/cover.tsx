"use client";
import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import bay from "./art/card-bay.jpg";
import lilies from "./art/card-lilies.jpg";
import trimBottom from "./art/trim-bottom.webp";
import trimTop from "./art/trim-top.webp";

const small = (src: typeof bay, width: number) => getImageProps({ src, alt: "", width, height: Math.round((width * src.height) / src.width) }).props.src;

/**
 * The sealed envelope in front of an invitation. It starts as plain HTML that works everywhere, and becomes 3D only
 * if this device can manage it. Whatever happens, "Skip" and the invitation underneath are always there.
 */
export function Cover({ name, first, onDone }: { name: string; first: boolean; onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<{ open: () => Promise<void>; dispose: () => void } | null>(null);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<"sealed" | "opening" | "leaving">("sealed");

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onDone();
    box.current?.focus();
    let gone = false;
    const weak = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!weak)
      import("./envelope-scene")
        .then(({ createEnvelope }) => {
          const style = getComputedStyle(canvas.current!);
          return createEnvelope({ canvas: canvas.current!, address: [name, "Wherever you are"], lilies: small(lilies, 1080), stamp: small(bay, 640), trims: [small(trimTop, 640), small(trimBottom, 640)], fonts: { display: style.getPropertyValue("--font-bodoni"), hand: style.getPropertyValue("--font-hand") } });
        })
        .then((s) => { if (gone) return s.dispose(); scene.current = s; setReady(true); })
        .catch(() => {}); // no WebGL, or it failed to load: the flat envelope stays
    return () => { gone = true; scene.current?.dispose(); };
    // The envelope is drawn once for this guest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function leave() {
    setPhase("leaving");
    setTimeout(onDone, 700);
  }
  async function open() {
    if (phase !== "sealed") return;
    setPhase("opening");
    if (scene.current) await Promise.race([scene.current.open(), new Promise((r) => setTimeout(r, 7000))]);
    leave();
  }

  return (
    <div ref={box} tabIndex={-1} className="cover no-print outline-none!" data-first={first || undefined} data-leaving={phase === "leaving" || undefined} role="dialog" aria-modal="true" aria-label={`An envelope addressed to ${name}`}>
      <p className="relative z-10 px-5 pt-4 text-center text-sm">Independent concept project, created by The Event Link. Every guest is invented.</p>
      <div className="grid min-h-0 place-items-center">
        <div className="flat-envelope" style={{ opacity: ready ? 0 : 1 }}>
          <p className="hand absolute left-[14%] top-[46%] text-[clamp(1.4rem,6vw,2.4rem)]">{name}<br /><span className="pl-[0.6em]">Wherever you are</span></p>
        </div>
        <canvas ref={canvas} aria-hidden="true" className="transition-opacity duration-500" style={{ opacity: ready ? 1 : 0 }} />
      </div>
      <div className="relative z-10 flex flex-col items-center gap-1 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 text-center">
        <button type="button" onClick={open} className={`btn ${phase === "sealed" ? "" : "invisible"}`}>Open the envelope</button>
        <button type="button" onClick={leave} className="link min-h-11 px-4">Skip to the invitation</button>
      </div>
      <noscript><style>{".ea .cover{display:none!important}"}</style></noscript>
    </div>
  );
}
