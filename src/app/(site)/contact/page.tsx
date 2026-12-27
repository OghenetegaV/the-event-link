import type { Metadata } from "next";
import { PageIntro } from "@/components/sections";
import { contact } from "@/lib/site";
import { EnquiryForm } from "./enquiry-form";

export const metadata: Metadata = {
  title: "Tell us about your event",
  description: "Send The Event Link the details of your event and the digital solutions you need.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <>
      <PageIntro title="Tell us about your event.">
        Estimates are fine. If we&apos;re not the right fit, we&apos;ll say so.
      </PageIntro>
      <section className="band">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <EnquiryForm />
          <aside className="self-start rounded-2xl bg-paper p-7">
            <h2 className="text-xl">What happens next</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-slate">
              <li>We read your inquiry and reply by email.</li>
              <li>If it looks like a fit, we arrange a call to go through the details.</li>
              <li>You receive a written proposal with a price and dates.</li>
            </ol>
            {contact.email && (
              <p className="mt-6 border-t border-line pt-5">
                Prefer email? <a href={`mailto:${contact.email}`} className="text-teal-ink underline">{contact.email}</a>
              </p>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
