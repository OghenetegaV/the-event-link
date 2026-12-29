import type { StaticImageData } from "next/image";
import mycel from "@/assets/beyond/exhibits/mycel.jpg";
import loop from "@/assets/beyond/exhibits/loop.jpg";
import kelp from "@/assets/beyond/exhibits/kelp.jpg";
import airbrick from "@/assets/beyond/exhibits/airbrick.jpg";
import tide from "@/assets/beyond/exhibits/tide.jpg";
import fold from "@/assets/beyond/exhibits/fold.jpg";
import stack from "@/assets/beyond/exhibits/stack.jpg";
import orbit from "@/assets/beyond/exhibits/orbit.jpg";
import weather from "@/assets/beyond/exhibits/weather.jpg";
import hands from "@/assets/beyond/exhibits/hands.jpg";
import echo from "@/assets/beyond/exhibits/echo.jpg";
import moon from "@/assets/beyond/exhibits/moon.jpg";
import elif from "@/assets/beyond/speakers/elif.jpg";
import maren from "@/assets/beyond/speakers/maren.jpg";
import kofi from "@/assets/beyond/speakers/kofi.jpg";
import luiza from "@/assets/beyond/speakers/luiza.jpg";
import aiko from "@/assets/beyond/speakers/aiko.jpg";
import yaw from "@/assets/beyond/speakers/yaw.jpg";

/** A still of each exhibit, taken from its own 3D model, for the pages that do not need the model itself. */
export const pictures: Partial<Record<string, StaticImageData>> = { mycel, loop, kelp, airbrick, tide, fold, stack, orbit, weather, hands, echo, moon };
/** Speakers' portraits. They are AI-generated, and the site says so. */
export const faces: Partial<Record<string, StaticImageData>> = { elif, maren, kofi, luiza, aiko, yaw };
