import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/services", "/solutions", "/how-it-works", "/work", "/work/the-ever-after", "/about", "/contact", "/privacy", "/terms", "/ever-after", "/ever-after/story", "/ever-after/celebration", "/ever-after/travel"].map((p) => ({ url: site.url + p }));
}
