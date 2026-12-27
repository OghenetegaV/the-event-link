import type { StaticImageData } from "next/image";
import type { Person } from "./model";
import aisha from "@/assets/control/team/aisha.jpg";
import chen from "@/assets/control/team/chen.jpg";
import daniel from "@/assets/control/team/daniel.jpg";
import hana from "@/assets/control/team/hana.jpg";
import layla from "@/assets/control/team/layla.jpg";
import marcus from "@/assets/control/team/marcus.jpg";
import nadia from "@/assets/control/team/nadia.jpg";
import omar from "@/assets/control/team/omar.jpg";
import priya from "@/assets/control/team/priya.jpg";
import ravi from "@/assets/control/team/ravi.jpg";
import sofia from "@/assets/control/team/sofia.jpg";
import tom from "@/assets/control/team/tom.jpg";
import yusuf from "@/assets/control/team/yusuf.jpg";
import zara from "@/assets/control/team/zara.jpg";

/** Portraits of the invented team, by person. They are AI-generated: nobody here is real. Anyone without one is shown by their initials. */
export const faces: Partial<Record<Person, StaticImageData>> = { aisha, chen, daniel, hana, layla, marcus, nadia, omar, priya, ravi, sofia, tom, yusuf, zara };
