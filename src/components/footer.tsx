import Link from "next/link";
import { services } from "@/lib/content";
import { contact, nav, showPlaceholders, site, social } from "@/lib/site";
import { LogoLight } from "./logo";

const linkClass = "flex min-h-10 items-center text-white/80 underline-offset-4 hover:text-white hover:underline";
const pending = <span className="text-white/65">(to be added)</span>;

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <p className="mb-2 font-display font-bold">{title}</p>
      <ul>{links.map((l) => <li key={l.href}><Link href={l.href} className={linkClass}>{l.label}</Link></li>)}</ul>
    </nav>
  );
}

export function Footer() {
  const details = [
    { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/[^+\d]/g, "")}` },
  ].filter((d) => d.value || showPlaceholders);
  const links = social.filter((s) => s.href || showPlaceholders);

  return (
    <footer className="bg-navy text-white">
      <div className="wrap grid gap-10 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-[1.700fr_1fr_1.700fr_1.200fr]">
        <div>
          <LogoLight />
          <p className="mt-5 max-w-xs text-white/80">
            The technology partner behind the event. We design and build digital solutions around what your event needs.
          </p>
        </div>
        <Column title="Explore" links={nav} />
        <Column title="Services" links={services.map((s) => ({ href: `/services#${s.slug}`, label: s.title }))} />
        {details.length + links.length > 0 && (
          <div>
            <p className="mb-2 font-display font-bold">Get in touch</p>
            <ul>
              {details.map((d) => (
                <li key={d.label}>
                  {d.value ? <a href={d.href} className={linkClass}>{d.value}</a> : <p className="flex min-h-10 items-center gap-2 text-white/80">{d.label} {pending}</p>}
                </li>
              ))}
              {links.map((s) => (
                <li key={s.label}>
                  {s.href ? <a href={s.href} className={linkClass}>{s.label}</a> : <p className="flex min-h-10 items-center gap-2 text-white/80">{s.label} {pending}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="wrap">
        <div className="flex flex-col justify-between gap-x-8 gap-y-2 border-t border-white/20 py-6 text-sm sm:flex-row sm:items-center">
          <p className="text-white/80">© 2026 {site.name}. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/privacy" className={linkClass}>Privacy Policy</Link>
            <Link href="/terms" className={linkClass}>Terms and Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
