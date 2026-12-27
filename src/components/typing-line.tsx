"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

const phrases = ["Custom Event Websites", "Smart Guest Management", "Seamless QR Check-in", "Digital Invitations", "Bespoke Event Platforms"];

export function TypingLine() {
  const [{ index, length, deleting }, setStep] = useState({ index: 0, length: phrases[0].length, deleting: false });
  const [paused, setPaused] = useState(false);
  const phrase = phrases[index];

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const complete = !deleting && length === phrase.length;
    const empty = deleting && length === 0;
    const timer = setTimeout(
      () =>
        setStep(
          complete
            ? { index, length, deleting: true }
            : empty
              ? { index: (index + 1) % phrases.length, length: 0, deleting: false }
              : { index, length: length + (deleting ? -1 : 1), deleting },
        ),
      complete ? 2200 : empty ? 350 : deleting ? 40 : 85,
    );
    return () => clearTimeout(timer);
  }, [index, length, deleting, paused, phrase]);

  return (
    <div className={`mt-6 ${paused ? "paused" : ""}`}>
      <p className="sr-only">We bring your ideas to life with {phrases.join(", ")}.</p>
      <p aria-hidden="true" className="text-slate">We bring your ideas to life with...</p>
      <div className="flex h-10 items-center gap-3">
        <p aria-hidden="true" data-typing className="font-display text-xl font-bold whitespace-nowrap sm:text-2xl">
          {phrase.slice(0, length)}
          <span className="cursor" />
        </p>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play the typing animation" : "Pause the typing animation"}
          className="ml-auto grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-slate hover:bg-white motion-reduce:hidden"
        >
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
      </div>
    </div>
  );
}
