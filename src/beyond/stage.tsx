"use client";
import { useEffect, useRef, useState } from "react";
import { sessions } from "./data";
import { when } from "./logic";
import type { Layout, View, World } from "./world";

export type Label = { key: string; node: React.ReactNode };
type Props = { view: View; layout?: Layout; auto?: boolean; labels: Label[]; onPick: (key: string) => void; onState?: (s: "ready" | "failed") => void; hold?: (w: World | null) => void; className?: string; fallback: React.ReactNode; name: string };

/**
 * Hosts the 3D exhibition. The scene is only fetched in the browser, and if it can't start
 * (no WebGL, an old phone, a blocked graphics card) the fallback takes its place, so nothing is lost.
 */
export function Stage({ view, layout = "none", auto, labels, onPick, onState, hold, className = "", fallback, name }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), tags = useRef(new Map<string, HTMLElement>()), world = useRef<World | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const pick = useRef(onPick), first = useRef(view), told = useRef(onState), held = useRef(hold);
  useEffect(() => { pick.current = onPick; told.current = onState; held.current = hold; });

  useEffect(() => {
    let off = false;
    const fail = () => { if (off) return; setState("failed"); told.current?.("failed"); };
    import("./world").then(({ createWorld }) => {
      if (off || !canvas.current) return;
      try {
        const live = sessions.find((x) => when(x) === "live") ?? sessions.find((x) => when(x) !== "past");
        const w = createWorld({
          canvas: canvas.current, labels: tags.current, auto,
          still: matchMedia("(prefers-reduced-motion: reduce)").matches,
          lite: matchMedia("(max-width: 760px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4,
          font: getComputedStyle(canvas.current).fontFamily,
          screen: live ? { kicker: when(live) === "live" ? "On now" : "Next", title: live.title } : { kicker: "Speaker theatre", title: "Watch every session again" },
          onPick: (key) => pick.current(key),
        });
        w.go(first.current, true); world.current = w; held.current?.(w); setState("ready"); told.current?.("ready");
      } catch { fail(); }
    }, fail);
    return () => { off = true; world.current?.dispose(); world.current = null; held.current?.(null); };
  }, [auto]);
  useEffect(() => { first.current = view; world.current?.go(view); }, [view]);
  useEffect(() => { world.current?.layout(layout); }, [layout, state]);

  if (state === "failed") return <div className={className}>{fallback}</div>;
  return (
    <div className={`bv-stage ${className}`}>
      <canvas ref={canvas} role="img" aria-label={name} />
      <div className="labels">{labels.map((l) => <div key={l.key} ref={(el) => { if (el) tags.current.set(l.key, el); else tags.current.delete(l.key); }}>{l.node}</div>)}</div>
      <div className="bv-load" style={{ opacity: state === "ready" ? 0 : 1, pointerEvents: "none" }} aria-hidden={state === "ready"}><div className="grid justify-items-center gap-4"><p className="mono">Opening the exhibition</p><div className="bar" /></div></div>
    </div>
  );
}
