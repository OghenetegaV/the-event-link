"use client";

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";

const modules = [
  { id: "rsvp", label: "RSVP", title: "Will you join us?", text: "Reply by the end of the month" },
  { id: "schedule", label: "Schedule", title: "Up next: Opening keynote", text: "10:00, Main hall" },
  { id: "ticket", label: "QR ticket", title: "Your ticket is ready", text: "Show it at the entrance" },
  { id: "seating", label: "Seating", title: "You're at table 6", text: "With five other guests" },
  { id: "poll", label: "Live poll", title: "Which session was best?", text: "Tap to answer" },
];

export function ModulePicker() {
  const [on, setOn] = useState(["rsvp", "schedule", "ticket"]);
  const toggle = (id: string) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);

  return (
    <div className="grid gap-6 rounded-2xl bg-paper p-5 sm:grid-cols-[1fr_1.150fr] sm:p-8">
      <fieldset>
        <legend className="mb-3 font-display text-lg font-bold">Choose what your event needs</legend>
        <div className="flex flex-wrap gap-2 sm:flex-col">
          {modules.map((mod) => (
            <label
              key={mod.id}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-[#7b8997] bg-white px-4 font-medium has-checked:border-teal-ink has-checked:bg-[#e3f6f3] has-focus-visible:outline-3 has-focus-visible:outline-teal"
            >
              <input type="checkbox" checked={on.includes(mod.id)} onChange={() => toggle(mod.id)} className="size-5 accent-teal-ink outline-none" />
              {mod.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mx-auto flex h-[31rem] w-full max-w-72 flex-col overflow-hidden rounded-[2rem] border-8 border-navy bg-navy">
        <div className="bg-navy px-5 pt-5 pb-6 text-white">
          <p className="font-display text-2xl font-bold">Your event</p>
          <p className="text-sm text-white/75">Sample guest page</p>
        </div>
        <ul aria-live="polite" className="grow space-y-2 rounded-b-[1.500rem] bg-white p-3">
          <LazyMotion features={domAnimation} strict>
            <MotionConfig reducedMotion="user" transition={{ duration: 0.22 }}>
              <AnimatePresence initial={false}>
                {modules
                  .filter((mod) => on.includes(mod.id))
                  .map((mod) => (
                    <m.li
                      key={mod.id}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      className="rounded-lg bg-paper px-4 py-2"
                    >
                      <p className="text-[0.940rem] font-semibold">{mod.title}</p>
                      <p className="text-sm text-slate">{mod.text}</p>
                    </m.li>
                  ))}
              </AnimatePresence>
            </MotionConfig>
          </LazyMotion>
          {on.length === 0 && <li className="p-4 text-center text-slate">Choose a feature to add it here.</li>}
        </ul>
      </div>
    </div>
  );
}
