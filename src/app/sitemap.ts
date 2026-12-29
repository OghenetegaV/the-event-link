import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/services", "/solutions", "/how-it-works", "/work", "/work/the-ever-after", "/work/nexus-summit", "/work/entrypoint", "/work/control-room", "/work/beyond-the-venue", "/about", "/contact", "/privacy", "/terms", "/ever-after", "/ever-after/story", "/ever-after/celebration", "/ever-after/travel", "/nexus", "/nexus/programme", "/nexus/speakers", "/nexus/partners", "/nexus/visit", "/nexus/register"].map((p) => ({ url: site.url + p }));
}
