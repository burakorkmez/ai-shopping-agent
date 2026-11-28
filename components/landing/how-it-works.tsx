import { MessageSquareText, MousePointerClick, ShoppingCart } from "lucide-react";
import { SectionHeading } from "./section-heading";

const steps = [
  {
    icon: MessageSquareText,
    title: "Ask",
    body: "Describe what you want in plain English: budget, brand, must-haves, deal-breakers.",
  },
  {
    icon: MousePointerClick,
    title: "Watch",
    body: "Your agent opens a real browser, searches the store, reads listings and reviews, and compares them live.",
  },
  {
    icon: ShoppingCart,
    title: "Decide",
    body: "Get a shortlist with prices, ratings and links. Say “add the second one” and it’s in your cart.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 border-y border-white/5 bg-surface/50 px-6 py-28 sm:py-36">
      <SectionHeading
        title={
          <>
            Three steps. <span className="text-chrome">Zero tabs.</span>
          </>
        }
      />

      <ol className="relative mx-auto mt-20 grid max-w-6xl gap-12 md:grid-cols-3 md:gap-8">
        {/* Connecting line on desktop */}
        <div className="absolute top-7 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent md:block" />

        {steps.map(({ icon: Icon, title, body }, i) => (
          <li
            key={title}
            data-reveal
            style={{ "--delay": `${i * 150}ms` } as React.CSSProperties}
            className="relative flex flex-col items-center text-center"
          >
            <span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-background text-brand shadow-[0_0_40px_-12px] shadow-brand/50">
              <Icon className="size-6" />
            </span>
            <h3 className="mt-7 font-display text-2xl font-semibold uppercase tracking-tight">{title}</h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
