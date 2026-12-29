import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap py-24">
      <p className="mono muted">Page not found</p>
      <h1 className="display mt-3 text-[clamp(2.6rem,8vw,6rem)]">This room isn&apos;t part of the exhibition.</h1>
      <p className="lede mt-5 max-w-[38rem]">The link may be old, or the work may have been taken off show. Everything that&apos;s open is one step away.</p>
      <p className="mt-8 flex flex-wrap gap-3"><Link className="btn" href="/beyond/explore">Enter the exhibition</Link><Link className="btn line" href="/beyond/exhibits">See every exhibit</Link></p>
    </section>
  );
}
