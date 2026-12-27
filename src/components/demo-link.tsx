import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** Demos are products in their own right, so they open in a new tab and this site stays where it was. */
export function DemoLink({ href, className, about, children }: { href: string; className?: string; about?: string; children: React.ReactNode }) {
  return (
    <Link href={href} target="_blank" prefetch={false} className={className}>
      {children} <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">{about && `: ${about}`} (opens in a new tab)</span>
    </Link>
  );
}
