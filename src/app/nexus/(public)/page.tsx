import { ArrowRight, Building2, CircleHelp, Compass, Layers, Route, Ticket } from "lucide-react";
import Link from "next/link";
import { DayBoard, Facts, Journey, Promises, Supporters, ThemeTabs, VenueFacts, Ways } from "@/nexus/home";
import { Backdrop } from "@/nexus/ui";
import { Hero } from "@/nexus/venue-explorer";

export default function Home() {
  return (
    <>
      <Hero>
        <div className="enter max-w-[41rem]">
          <p className="eyebrow text-frost!">12–14 October 2027 <span className="mx-1.5 text-ash">/</span> Albion Dock Halls, London</p>
          <h1 id="summit" className="display mt-5">Three days on the <span className="hl">decisions technology</span> is making</h1>
          <p className="mt-5 max-w-[27rem] text-[clamp(1.02rem,1.3vw,1.15rem)] leading-normal">Nexus Summit brings together the people who build those systems, and the people who live with them.</p>
        </div>
        <div className="flex flex-wrap gap-2"><Link href="/nexus/register" className="btn">Register<ArrowRight className="go size-4" aria-hidden="true" /></Link><Link href="/nexus/programme" className="btn quiet">View the programme</Link></div>
      </Hero>

      <section className="pale stage" aria-labelledby="why">
        <div className="lines" />
        <div className="page gap-y text-center">
          <p className="eyebrow"><CircleHelp aria-hidden="true" />Why Nexus</p>
          <h2 id="why" className="statement rise mx-auto mt-5 max-w-3xl">A loan, a bus route, a job offer, <span className="hl">a power cut</span>. Somewhere in each one, a system <span className="hl">made a choice</span>.</h2>
          <Promises />
        </div>
      </section>

      <section className="stage overflow-hidden" aria-labelledby="themes">
        <Backdrop centre />
        <div className="page gap-y text-center">
          <p className="eyebrow"><Layers aria-hidden="true" />Four themes</p>
          <h2 id="themes" className="h2 mt-4">What we&apos;ll <span className="hl">argue about</span></h2>
          <div className="text-left"><ThemeTabs /></div>
        </div>
      </section>

      <section className="stage overflow-hidden border-t border-edge" aria-labelledby="journey">
        <div className="lines" /><div className="grain" />
        <div className="page gap-y pb-10! text-center">
          <p className="eyebrow"><Route aria-hidden="true" />Your summit</p>
          <h2 id="journey" className="h2 mx-auto mt-4 max-w-2xl">From the day you <span className="hl">sign up</span> to the slides you <span className="hl">take home</span></h2>
          <div className="text-left"><Journey /></div>
        </div>
        <div className="page pb-[clamp(4rem,8vw,7rem)]" aria-labelledby="numbers" role="group"><Facts /></div>
      </section>

      <section className="pale" aria-labelledby="days"><div className="page gap-y"><DayBoard /></div></section>

      <section className="stage overflow-hidden" aria-labelledby="ways">
        <Backdrop />
        <div className="page gap-y text-center">
          <p className="eyebrow"><Ticket aria-hidden="true" />Registration</p>
          <h2 id="ways" className="h2 mt-4">Choose how <span className="hl">you&apos;re coming</span></h2>
          <div className="text-left"><Ways /></div>
        </div>
      </section>

      <section className="border-t border-edge" aria-labelledby="venue">
        <div className="page gap-y grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.25fr]">
          <div className="rise"><p className="eyebrow"><Compass aria-hidden="true" />The venue</p><h2 id="venue" className="h2 mt-4">Albion <span className="hl">Dock Halls</span></h2><p className="lede mt-4 max-w-md">Two floors on the water at Royal Docks, fifteen minutes from the City and five from the airport.</p><Link href="/nexus/visit" className="btn quiet mt-8">Explore the building<ArrowRight className="go size-4" aria-hidden="true" /></Link></div>
          <div className="rise"><VenueFacts /></div>
        </div>
      </section>

      <section className="border-t border-edge" aria-labelledby="partners">
        <div className="page gap-y">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5"><div><p className="eyebrow"><Building2 aria-hidden="true" />Partners</p><h2 id="partners" className="h2 mt-4 max-w-xl">They pay for the lights. <span className="hl">None of them</span> choose the speakers.</h2></div><Link href="/nexus/partners" className="btn quiet">Sponsors and exhibitors</Link></div>
          <Supporters />
        </div>
      </section>

      <section className="page pb-[clamp(4rem,8vw,7rem)]" aria-labelledby="join">
        <div className="card stage overflow-hidden px-6 py-16 text-center sm:py-24">
          <Backdrop centre slants />
          <p className="eyebrow">Registration is open</p>
          <h2 id="join" className="h1 mx-auto mt-5">See you <span className="hl">in October</span></h2>
          <p className="lede mx-auto mt-5 max-w-md">Attendance is free, and places are limited to 1,500. It takes about two minutes.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-2"><Link href="/nexus/register" className="btn">Register<ArrowRight className="go size-4" aria-hidden="true" /></Link><Link href="/nexus/visit#questions" className="btn quiet">Questions first</Link></div>
        </div>
      </section>
    </>
  );
}
