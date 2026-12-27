import Link from "next/link";
import { SiteShell } from "@/components/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
    <div className="wrap band">
      <h1 className="title">We can&apos;t find that page</h1>
      <p className="mt-4 text-lg text-slate">The link may be old or mistyped.</p>
      <Link href="/" className="button mt-8 bg-navy text-white">Go to the home page</Link>
    </div>
    </SiteShell>
  );
}
