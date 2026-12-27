"use server";

import { options } from "@/lib/site";
import { textFields, type EnquiryState } from "./fields";

const pick = (list: string[], value = "") => list.includes(value);

export async function sendEnquiry(_: EnquiryState, data: FormData): Promise<EnquiryState> {
  const values: EnquiryState["values"] = {};
  for (const f of textFields) {
    const v = data.get(f);
    values[f] = typeof v === "string" ? v.trim().slice(0, f === "details" ? 5000 : 200) : "";
  }
  const services = options.services.filter((s) => data.getAll("services").includes(s));

  const errors: EnquiryState["errors"] = {};
  if (!values.name) errors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email!)) errors.email = "Enter an email address we can reply to, like name@company.com.";
  if (!values.country) errors.country = "Enter your country.";
  if (!pick(options.eventType, values.eventType)) errors.eventType = "Choose the closest event type.";
  if (!values.date) errors.date = "Enter a date or a rough timeframe.";
  if (!pick(options.attendees, values.attendees)) errors.attendees = "Choose an estimate.";
  if (!pick(options.budget, values.budget)) errors.budget = "Choose a range, or \"Not sure yet\".";
  if (!services.length) errors.services = "Choose at least one service, or \"Not sure yet\".";
  if (Object.keys(errors).length) return { status: "invalid", values, services, errors };

  const failed: EnquiryState = { status: "failed", values, services, errors };

  // Spam checks: a field people can't see, and forms completed impossibly fast.
  if (data.get("website") || Number(data.get("elapsed")) < 3000) return failed;

  const { RESEND_API_KEY, ENQUIRY_FROM, ENQUIRY_TO } = process.env;
  if (!RESEND_API_KEY || !ENQUIRY_FROM || !ENQUIRY_TO) {
    console.error("Inquiry not sent: set RESEND_API_KEY, ENQUIRY_FROM and ENQUIRY_TO.");
    return failed;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: ENQUIRY_FROM,
        to: ENQUIRY_TO,
        reply_to: values.email,
        subject: `New event inquiry: ${values.eventType}`,
        text: [
          `Name: ${values.name}`,
          `Email: ${values.email}`,
          `Company: ${values.company || "Not given"}`,
          `Country: ${values.country}`,
          `Event type: ${values.eventType}`,
          `Date or timeframe: ${values.date}`,
          `Attendees: ${values.attendees}`,
          `Services: ${services.join(", ")}`,
          `Budget (USD): ${values.budget}`,
          "",
          values.details || "No additional details.",
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Email service returned ${res.status}`);
  } catch (error) {
    console.error("Inquiry not sent:", error instanceof Error ? error.message : "unknown error");
    return failed;
  }
  return { status: "sent", values: {}, services: [], errors: {} };
}
