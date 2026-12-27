"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { options } from "@/lib/site";
import { sendEnquiry } from "./actions";
import { textFields, type EnquiryState, type Field } from "./fields";

const initial: EnquiryState = { status: "idle", values: {}, services: [], errors: {} };

export function EnquiryForm() {
  const openedAt = useRef(0);
  const status = useRef<HTMLDivElement>(null);
  const [state, action, pending] = useActionState(async (previous: EnquiryState, data: FormData): Promise<EnquiryState> => {
    data.set("elapsed", String(Date.now() - openedAt.current));
    try {
      return await sendEnquiry(previous, data);
    } catch {
      // The request never reached the server, for example when offline. Keep the answers.
      const values = Object.fromEntries(textFields.map((f) => [f, String(data.get(f) ?? "")]));
      return { status: "failed", values, services: data.getAll("services").map(String), errors: {} };
    }
  }, initial);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (state.status !== "idle") status.current?.focus();
  }, [state]);

  const props = (name: Field) => ({
    id: name,
    name,
    defaultValue: state.values[name] ?? "",
    "aria-invalid": state.errors[name] ? true : undefined,
    "aria-describedby": state.errors[name] ? `${name}-error` : undefined,
    className: "field aria-invalid:border-2 aria-invalid:border-[#b3261e]",
  });
  const label = (name: Field, text: string) => <label htmlFor={name} className="mb-1.5 block font-semibold">{text}</label>;
  const error = (name: Field | "services") =>
    state.errors[name] && <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-[#b3261e]">{state.errors[name]}</p>;
  const select = (name: "eventType" | "attendees" | "budget", text: string) => (
    <div>
      {label(name, text)}
      <select key={`${name}-${state.values[name]}`} {...props(name)} required>
        <option value="">Choose one</option>
        {options[name].map((o) => <option key={o}>{o}</option>)}
      </select>
      {error(name)}
    </div>
  );

  if (state.status === "sent")
    return (
      <div ref={status} tabIndex={-1} role="status" className="self-start rounded-2xl bg-navy p-8 text-white">
        <h2 className="text-2xl">Your inquiry has been sent</h2>
        <p className="mt-3 text-white/80">Thank you. We&apos;ll read it and reply to the email address you gave us.</p>
      </div>
    );

  return (
    <form action={action} noValidate className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
      {state.status !== "idle" && (
        <div ref={status} tabIndex={-1} role="alert" className="rounded-lg bg-[#fdecea] p-4 font-medium text-[#8c1d18] sm:col-span-2">
          {state.status === "invalid"
            ? "Some details are missing. Check the marked fields below."
            : "We couldn't send your inquiry. Your answers are still here, so please try again in a few minutes."}
        </div>
      )}
      <div>{label("name", "Full name")}<input {...props("name")} autoComplete="name" required />{error("name")}</div>
      <div>{label("email", "Work email")}<input {...props("email")} type="email" autoComplete="email" required />{error("email")}</div>
      <div>{label("company", "Company or organization (optional)")}<input {...props("company")} autoComplete="organization" /></div>
      <div>{label("country", "Country")}<input {...props("country")} autoComplete="country-name" required />{error("country")}</div>
      {select("eventType", "Event type")}
      <div>{label("date", "Event date or timeframe")}<input {...props("date")} placeholder="For example, June or a set date" required />{error("date")}</div>
      {select("attendees", "Estimated attendees")}
      {select("budget", "Estimated budget (USD)")}
      <fieldset
        key={state.services.join()}
        className="sm:col-span-2"
        aria-describedby={state.errors.services ? "services-error" : undefined}
      >
        <legend className="mb-2 font-semibold">Services required</legend>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {options.services.map((s) => (
            <label key={s} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-[#7b8997] px-4 py-2 leading-tight has-checked:border-teal-ink has-checked:bg-[#e3f6f3]">
              <input type="checkbox" name="services" value={s} defaultChecked={state.services.includes(s)} className="size-5 shrink-0 accent-teal-ink" />
              {s}
            </label>
          ))}
        </div>
        {error("services")}
      </fieldset>
      <div className="sm:col-span-2">{label("details", "Additional project details (optional)")}<textarea {...props("details")} rows={5} /></div>
      <div hidden>
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
        <button disabled={pending} className="button bg-teal text-navy hover:bg-mint disabled:cursor-wait">
          {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          {pending ? "Sending your inquiry" : "Send your inquiry"}
        </button>
        <p className="max-w-sm text-sm text-slate">
          We use these details only to answer your inquiry. Read our{" "}
          <Link href="/privacy" className="text-teal-ink underline">privacy policy</Link>.
        </p>
      </div>
    </form>
  );
}
