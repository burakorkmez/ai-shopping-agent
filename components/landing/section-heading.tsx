export function SectionHeading({
  title,
  description,
}: {
  title: React.ReactNode;
  description?: string;
}) {
  return (
    <div data-reveal className="mx-auto max-w-2xl text-center">
      <h2 className="font-display text-3xl leading-tight font-semibold uppercase tracking-tight sm:text-5xl">
        {title}
      </h2>
      {description && <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>}
    </div>
  );
}
