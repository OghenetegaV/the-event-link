"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { findInvitation } from "./logic";
import { planner } from "./model";
import { recoverLink } from "./logic";
import { as, update, useOnline, useWedding } from "./store";

/** Slows down anyone guessing codes. A real server would also limit by address. */
const tries: number[] = [];
const tooMany = () => { const now = Date.now(); while (tries.length && now - tries[0] > 60_000) tries.shift(); return tries.length >= 6; };

export function FindInvitation() {
  const state = useWedding();
  const router = useRouter();
  const online = useOnline();
  const [problem, setProblem] = useState("");
  const [emailProblem, setEmailProblem] = useState("");
  const [asked, setAsked] = useState("");
  const code = useRef<HTMLInputElement>(null);
  const email = useRef<HTMLInputElement>(null);

  function open(e: React.FormEvent) {
    e.preventDefault();
    const raw = code.current!.value;
    const fail = (m: string) => { setProblem(m); code.current?.focus(); };
    if (!raw.trim()) return fail("Type the code printed under your names on the card");
    if (tooMany()) return fail("That's a lot of tries. Please wait a minute, or ask for your link below");
    const found = findInvitation(state, raw);
    if (found.status === "found") return router.push(`/ever-after/i/${found.invitation.code}`);
    tries.push(Date.now());
    fail(found.status === "replaced" ? "This code has been replaced by a newer one. Ask for your link below and we'll send the current one" : "We can't find that code. It has ten letters and numbers, and never uses O, I, L, 0 or 1");
  }
  function recover(e: React.FormEvent) {
    e.preventDefault();
    const value = email.current!.value.trim();
    const bad = !value ? "Type the email address we'd have for you" : !/^\S+@\S+\.\S+$/.test(value) ? "That doesn't look like a full email address. It should look like name@example.com" : !online ? "You're offline, so we can't send anything yet. Try again when you're connected, or call Naledi" : "";
    setEmailProblem(bad);
    if (bad) return email.current?.focus();
    update((s) => recoverLink(s, value, as("Guest")));
    setAsked(value);
  }
  return (
    <div className="grid gap-14 md:grid-cols-2 md:gap-20">
      <form onSubmit={open} noValidate>
        <h2 className="h3">I have my code</h2>
        <label htmlFor="code" className="mt-5 block font-semibold">Invitation code</label>
        <p id="code-hint" className="mb-2 text-moss">Ten letters and numbers, such as FKM7Q-4XW9D</p>
        <input ref={code} id="code" className="input font-semibold uppercase tracking-widest" autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={!!problem} aria-describedby="code-hint code-error" />
        <p id="code-error" role="alert" className="error mt-2">{problem}</p>
        <button className="btn mt-4">Open my invitation</button>
      </form>
      <div>
        <h2 className="h3">I&apos;ve lost my link</h2>
        {asked ? (
          <div role="status" className="mt-5">
            <p>If <strong>{asked}</strong> is on the guest list, a message with your link is on its way.</p>
            <p className="mt-3">We can&apos;t say here whether an address is on the list, because that would let anyone check who&apos;s invited. Nothing after ten minutes? Call or text {planner.name} on {planner.phone}.</p>
            <button type="button" className="link mt-3 min-h-11" onClick={() => setAsked("")}>Try another address</button>
            <p className="mt-4 bg-shell p-4 text-sm">In this demo no email is sent. Open the demo guide at the top of the page to see the message.</p>
          </div>
        ) : (
          <form onSubmit={recover} noValidate>
            <label htmlFor="email" className="mt-5 block font-semibold">Your email address</label>
            <p id="email-hint" className="mb-2 text-moss">For this demo, use folake.adeyemi@post.example</p>
            <input ref={email} id="email" type="email" className="input" autoComplete="email" aria-invalid={!!emailProblem} aria-describedby="email-hint email-error" />
            <p id="email-error" role="alert" className="error mt-2">{emailProblem}</p>
            <button className="btn quiet mt-4">Send my link again</button>
          </form>
        )}
      </div>
    </div>
  );
}
