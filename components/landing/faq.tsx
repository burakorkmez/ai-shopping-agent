import { Plus } from "lucide-react";
import { SectionHeading } from "./section-heading";

const faqs = [
  {
    q: "What can the agent actually do?",
    a: "It searches the store, reads listings and reviews, compares options, and adds, removes or updates items in your cart. You can ask follow-ups like “compare the first two” or “find something cheaper”.",
  },
  {
    q: "Which stores are supported?",
    a: "Target.com today. We’re focusing on making one store work really well before adding more retailers.",
  },
  {
    q: "Will it buy things without asking me?",
    a: "No. The agent never enters checkout. When you’re ready, you take over the live browser and complete the purchase yourself.",
  },
  {
    q: "Do you see my store password?",
    a: "No. If you choose to sign in to the store, you type directly into the live browser. Your session is kept in an isolated browser profile that you can reset anytime from settings.",
  },
  {
    q: "What counts as an agent run?",
    a: "One request that sends your agent browsing. Quick chat replies that don’t open the browser are free, and runs that fail on our side don’t count.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Manage or cancel your plan from settings in a couple of clicks. You keep Pro until the end of your billing period.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 px-6 py-28 sm:py-36">
      <SectionHeading title="Questions, answered." />

      <div data-reveal className="mx-auto mt-14 max-w-3xl divide-y divide-white/8 border-y border-white/8">
        {faqs.map(({ q, a }) => (
          <details key={q} name="faq" className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left text-base font-medium transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
              {q}
              <Plus className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <p className="-mt-1 pb-6 pr-10 text-sm leading-relaxed text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
