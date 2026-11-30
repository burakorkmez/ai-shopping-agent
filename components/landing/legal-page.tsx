import { PageShell } from "./page-shell";

/** Simple long-form layout for Terms and Privacy. */
export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { heading: string; body: string | string[] }[];
}) {
  return (
    <PageShell>
      <article className="mx-auto max-w-2xl px-6 pt-36 pb-28">
        <h1 className="font-display text-4xl font-semibold uppercase tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated {updated}</p>
        <p className="mt-8 rounded-xl border border-amber-400/30 bg-amber-400/[0.06] px-4 py-3 text-sm text-amber-200">
          Placeholder text. Replace with reviewed legal copy before launch.
        </p>
        <div className="mt-12 space-y-10">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold">{section.heading}</h2>
              {[section.body].flat().map((paragraph) => (
                <p key={paragraph} className="mt-3 leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </article>
    </PageShell>
  );
}
