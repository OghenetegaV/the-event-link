import type { Metadata } from "next";
import { Legal } from "@/components/legal";
import { PageIntro } from "@/components/sections";

export const metadata: Metadata = { title: "Terms and conditions", description: "Terms for using The Event Link website.", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <>
      <PageIntro title="Terms and conditions">These terms cover the use of this website. Client projects have their own written agreement.</PageIntro>
      <Legal
        sections={[
          ["Using this website", "You may browse this website and contact us about a project. Please don't misuse the inquiry form, try to disrupt the website or access parts of it that aren't public."],
          ["Prices and services", "Prices and descriptions here are a guide, not an offer. The scope, price and dates for your project are set out in a written proposal that both sides accept."],
          ["Concept projects", "Projects marked as concepts were created to demonstrate our approach. The people and events shown in them are fictional."],
          ["Our content", "The Event Link name, logo, designs and text on this website belong to us unless stated otherwise. Please ask before reusing them."],
          ["Accuracy and availability", "We try to keep this website accurate and available, but we can't promise it will always be free of errors or interruptions."],
          ["Changes", "We may update these terms. The date below shows when they last changed."],
        ]}
      />
    </>
  );
}
