import type { Metadata } from "next";
import { Legal } from "@/components/legal";
import { PageIntro } from "@/components/sections";

export const metadata: Metadata = { title: "Privacy policy", description: "How The Event Link handles details sent through this website.", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <>
      <PageIntro title="Privacy policy">What happens to the details you send through this website.</PageIntro>
      <Legal
        sections={[
          ["What we collect", "When you send the inquiry form, we receive your name, email address, company, country, budget range and what you tell us about your event. This website doesn't use advertising or analytics cookies."],
          ["Why we use it", "We use your details to answer your inquiry and, if you ask for one, prepare a proposal. We don't sell them or add you to a mailing list."],
          ["Who handles it", "Your inquiry reaches us through our email delivery and website hosting providers, which process it on our behalf. They may do so outside your country."],
          ["Your choices", "You can ask to see, correct or delete the details you sent us. Use the inquiry form and say what you'd like us to do."],
          ["Event guest data", "Guest information collected for a client's event is covered by a separate agreement with that client, including who can access it and when it is deleted."],
        ]}
      />
    </>
  );
}
