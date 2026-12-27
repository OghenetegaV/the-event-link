import type { Metadata } from "next";
import { notFound } from "next/navigation";
// Any address under the summit that isn't a page gets the summit's own "not here" page, not the studio's.
export const metadata: Metadata = { title: "Page not found" };
export const generateStaticParams = () => [{ rest: ["not-found"] }];
export default function Missing() { notFound(); }
