import { BarChart3, Globe, Hand, KeyRound, Lock, ShieldCheck, ShoppingBag } from "lucide-react";
import { SectionHeading } from "./section-heading";

// Cards with a `visual` span two columns on desktop and show a small UI vignette.
const features: { icon: typeof Globe; title: string; body: string; visual?: React.ReactNode }[] = [
  {
    icon: Globe,
    title: "A real browser, not a guess",
    body: "Your agent reads the live store page, so prices, stock and ratings come from the listing itself, not from stale training data.",
    visual: <LiveListing />,
  },
  {
    icon: Hand,
    title: "Take control anytime",
    body: "Log in, clear a CAPTCHA or just look around. Hand it back when you’re done and the agent picks up where it left off.",
  },
  {
    icon: BarChart3,
    title: "Comparisons that make sense",
    body: "Side-by-side prices, ratings and key specs, with a clear pick and the reason behind it.",
  },
  {
    icon: ShieldCheck,
    title: "You approve every purchase",
    body: "The agent stops at the cart. Checkout always happens in your hands, never on autopilot.",
    visual: <CartHandoff />,
  },
  {
    icon: ShoppingBag,
    title: "A cart that remembers",
    body: "Your store cart carries over between conversations, so nothing you picked gets lost.",
  },
  {
    icon: KeyRound,
    title: "Private by design",
    body: "When you sign in to a store, you type into the browser yourself. We never see or store your passwords.",
    visual: <PrivateLogin />,
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-16 px-6 py-28 sm:py-36">
      <SectionHeading
        title={
          <>
            Built like a <span className="text-chrome">personal shopper.</span>
          </>
        }
        description="Everything a great shopping assistant would do, minus the endless scrolling."
      />

      <div className="mx-auto mt-16 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, body, visual }, i) => (
          <article
            key={title}
            data-reveal
            style={{ "--delay": `${(i % 3) * 120}ms` } as React.CSSProperties}
            className={`group relative flex items-center gap-8 overflow-hidden rounded-2xl border border-white/8 bg-surface p-7 transition-colors hover:border-white/20 ${visual ? "lg:col-span-2" : ""}`}
          >
            {/* Hover glow */}
            <div className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-brand/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
            <div className="flex-1">
              <span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-brand">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-6 text-lg font-semibold">{title}</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
            {visual && (
              <div className="hidden w-64 shrink-0 transition-transform duration-500 group-hover:-translate-y-1 lg:block">
                {visual}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function LiveListing() {
  return (
    <div className="rounded-xl border border-white/10 bg-background/80 p-3 text-xs">
      <div className="flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-1.5 text-muted-foreground">
        <Lock className="size-3" />
        <span className="truncate">target.com/p/nova-anc-over-ear</span>
      </div>
      <div className="mt-3 flex items-end justify-between">
        <div>
          <p className="font-medium">Nova ANC Over-Ear</p>
          <p className="mt-1 flex items-center gap-1.5 text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            In stock
          </p>
        </div>
        <p className="font-display text-lg font-semibold">$129.99</p>
      </div>
      <p className="mt-3 border-t border-white/5 pt-2 text-[11px] text-muted-foreground">Read from the page just now</p>
    </div>
  );
}

function CartHandoff() {
  return (
    <div className="rounded-xl border border-white/10 bg-background/80 p-3 text-xs">
      <div className="flex justify-between">
        <span className="text-muted-foreground">Cart · 1 item</span>
        <span className="font-medium">$129.99</span>
      </div>
      <div className="my-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-brand">
        <span className="h-px flex-1 bg-brand/30" />
        Agent stops here
        <span className="h-px flex-1 bg-brand/30" />
      </div>
      <div className="flex items-center justify-center gap-2 rounded-md bg-foreground py-2 font-semibold text-background">
        <Hand className="size-3.5" />
        You check out
      </div>
    </div>
  );
}

function PrivateLogin() {
  return (
    <div className="rounded-xl border border-white/10 bg-background/80 p-3 text-xs">
      <p className="text-muted-foreground">Password</p>
      <div className="mt-1.5 flex items-center justify-between rounded-md border border-white/10 px-2.5 py-2">
        <span className="tracking-[0.3em]">••••••••••</span>
        <span className="h-3.5 w-px animate-pulse bg-brand" />
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="size-3.5 text-brand" />
        Typed by you, never seen by us
      </p>
    </div>
  );
}
