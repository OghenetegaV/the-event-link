import Image from "next/image";
import Link from "next/link";
import bay from "@/ever-after/art/card-bay.jpg";
import lilies from "@/ever-after/art/card-lilies.jpg";
import cableway from "@/ever-after/art/cableway.jpg";
import urn from "@/ever-after/art/urn.jpg";
import { Countdown } from "@/ever-after/countdown";
import { InvitationLink } from "@/ever-after/invitation-link";
import { Postmark } from "@/ever-after/postmark";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="page relative z-10 pt-10 sm:pt-14">
          <h1><span className="max-md:block">Amara</span> <span className="amp">&amp;</span> <span>Daniel</span></h1>
          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5 text-lg sm:mt-9">
            <p className="font-medium">Saturday 6 November 2027<br />Cape Town, South Africa</p>
            <InvitationLink />
          </div>
        </div>
        <Image src={lilies} alt="A vintage painted postcard of white arum lilies beside the sea near Camps Bay, with mountains behind" preload sizes="100vw" quality={75} className="painting -mt-10 h-[62svh] min-h-96 w-full object-cover object-[38%_60%] sm:-mt-24 md:h-[78svh] lg:object-[50%_72%]" />
      </section>

      <section className="page gap-y" aria-labelledby="letter">
        <div className="postcard mx-auto grid max-w-5xl gap-8 p-6 sm:p-10 md:grid-cols-[1.35fr_1fr] md:gap-10">
          <div className="md:border-r md:border-[#b9b39f] md:pr-10">
            <h2 id="letter" className="hand text-3xl! tracking-normal!">Dear you,</h2>
            <div className="hand mt-4 space-y-4 text-[1.55rem]">
              <p>We met in Cape Town because the cable car was closed. We fell in love by post. It only seemed right to ask you there by post too.</p>
              <p>Come for the weekend. Bring something warm for the evening, shoes that can manage a lawn, and your best stories about us.</p>
              <p>All our love,<br />Amara and Daniel</p>
            </div>
          </div>
          <div className="relative">
            <div className="flex items-start justify-end">
              <Postmark className="-mr-8 mt-3 w-36 text-aloe/70" />
              <div className="stamp w-28 shrink-0 sm:w-32"><Image src={bay} alt="" sizes="8rem" className="aspect-[4/5] w-full object-cover object-[45%_50%]" /></div>
            </div>
            <p className="address hand mt-8 text-2xl"><span>Everyone we love</span><span>Wherever you are</span><span><Countdown /></span></p>
          </div>
        </div>
      </section>

      <section className="page grid items-center gap-10 pb-[clamp(4rem,9vw,8rem)] md:grid-cols-[1.2fr_1fr] md:gap-16">
        <Image src={cableway} alt="The cable station on Table Mountain with cloud pouring over the cliff" sizes="(min-width: 768px) 55vw, 100vw" className="w-full" />
        <div>
          <h2 className="h2">It started with a mountain we never went up</h2>
          <p className="mt-5">Table Mountain, March 2019. High wind, a closed ticket office, and two strangers with one day each in the city.</p>
          <Link href="/ever-after/story" className="link mt-5 inline-flex min-h-11 items-center">Read our story</Link>
        </div>
      </section>

      <section className="bg-shell">
        <div className="page gap-y grid items-end gap-10 md:grid-cols-[1fr_0.7fr] md:gap-16">
          <div>
            <h2 className="h2">The lily garden, half past three</h2>
            <p className="mt-5 max-w-xl">We&apos;re getting married outdoors in Constantia, among the arum lilies that flower there every spring. Your invitation has the address, your part of the weekend and your own reply.</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link href="/ever-after/celebration" className="btn">See the celebration</Link>
              <Link href="/ever-after/travel" className="btn quiet">Plan your trip</Link>
            </div>
            <p className="mt-8 font-medium">Please reply by 1 August 2027.</p>
          </div>
          <Image src={urn} alt="White garden roses in a stone urn" sizes="(min-width: 768px) 35vw, 100vw" className="aspect-[4/5] w-full object-cover" />
        </div>
      </section>
    </>
  );
}
