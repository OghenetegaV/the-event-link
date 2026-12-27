import { packages } from "@/lib/site";

export function Packages() {
  return (
    <>
      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {packages.map((p) => (
          <article key={p.name} className={`flex flex-col rounded-2xl p-7 ${p.featured ? "bg-navy text-white" : "border border-line bg-white"}`}>
            <h3 className="text-xl">{p.name}</h3>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight">{p.price}</p>
            <p className={`mt-3 ${p.featured ? "text-white/80" : "text-slate"}`}>{p.summary}</p>
            <ul className="mt-6 mb-7 grow space-y-3">
              {p.includes.map((i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-teal" />
                  {i}
                </li>
              ))}
            </ul>
            <p className={`border-t pt-4 text-sm ${p.featured ? "border-white/25 text-white/80" : "border-line text-slate"}`}>{p.limits}</p>
          </article>
        ))}
      </div>
      <p className="mt-5 text-slate">
        Introductory prices in US dollars. Hosting after the event, payment gateway fees and on-site staff are quoted separately.
      </p>
    </>
  );
}
