export function Legal({ sections }: { sections: [string, string][] }) {
  return (
    <div className="wrap band">
      <div className="max-w-3xl space-y-9">
        {sections.map(([title, text]) => (
          <section key={title}><h2 className="text-2xl">{title}</h2><p className="mt-2 text-lg text-slate">{text}</p></section>
        ))}
        <p className="text-slate">Last updated: 26 December 2026</p>
      </div>
    </div>
  );
}
