import Image, { type StaticImageData } from "next/image";
import { ArrowUp, Check, Hand, Lock, RotateCw, Star } from "lucide-react";
import headphonesBlack from "@/public/images/headphones-black.png";
import headphonesSilver from "@/public/images/headphones-silver.png";
import headphonesSage from "@/public/images/headphones-sage.png";
import { SectionHeading } from "./section-heading";

// Fictional products for the mock; real results come from the live store.
const products: { name: string; price: string; rating: string; image: StaticImageData; best?: boolean }[] = [
  { name: "Nova ANC Over-Ear", price: "$129.99", rating: "4.6", image: headphonesBlack, best: true },
  { name: "Lumen Studio Wireless", price: "$119.00", rating: "4.4", image: headphonesSilver },
  { name: "Sage Comfort 45", price: "$99.99", rating: "4.5", image: headphonesSage },
];

const steps = [
  "Opened target.com",
  "Searched “wireless headphones”",
  "Filtered to under $150",
  "Read 12 listings and 340 reviews",
];

export function Demo() {
  return (
    <section id="demo" className="relative scroll-mt-16 overflow-x-clip px-6 py-28 sm:py-36">
      <SectionHeading
        title={
          <>
            Watch it shop. <span className="text-chrome">Take over anytime.</span>
          </>
        }
        description="Chat on the left, a real browser on the right. Every search, click and comparison happens where you can see it."
      />

      <div data-reveal className="relative mx-auto mt-16 max-w-6xl">
        {/* Soft glow behind the window */}
        <div className="absolute -inset-x-10 -top-10 -bottom-10 -z-10 rounded-[3rem] bg-brand-strong/10 blur-3xl" />

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl shadow-black/60">
          {/* Window chrome */}
          <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="ml-4 text-xs text-muted-foreground">aisle.app/chat/headphones-under-150</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <ChatPanel />
            <BrowserPanel />
          </div>
        </div>
      </div>
    </section>
  );
}

function ChatPanel() {
  return (
    <div className="flex flex-col gap-5 border-white/5 p-5 sm:p-6 lg:border-r">
      <div data-stagger className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-white/10 px-4 py-3 text-sm">
        Find me good wireless headphones under $150 on Target.
      </div>

      <ul className="space-y-2.5 rounded-xl border border-white/5 bg-black/20 p-4">
        {steps.map((step, i) => (
          <li
            key={step}
            data-stagger
            style={{ "--delay": `${300 + i * 350}ms` } as React.CSSProperties}
            className="flex items-center gap-3 text-xs text-muted-foreground"
          >
            <span className="grid size-4 place-items-center rounded-full bg-brand/15 text-brand">
              <Check className="size-2.5" strokeWidth={3} />
            </span>
            {step}
          </li>
        ))}
      </ul>

      <div data-stagger style={{ "--delay": "1800ms" } as React.CSSProperties} className="space-y-3">
        <p className="text-sm leading-relaxed text-foreground/90">
          Here are my top 3. The <span className="font-medium text-foreground">Nova ANC</span> is the best
          overall: strongest noise cancelling and 40-hour battery, $20 under budget.
        </p>
        <div className="grid grid-cols-3 gap-2">
          {products.map((product) => (
            <div
              key={product.name}
              className={`relative rounded-lg border p-2 ${product.best ? "border-brand/50 bg-brand/5" : "border-white/5 bg-white/[0.02]"}`}
            >
              {product.best && (
                <span className="absolute top-1.5 left-1.5 z-10 rounded bg-brand px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-background">
                  Best pick
                </span>
              )}
              <Image src={product.image} alt={product.name} sizes="140px" className="aspect-square rounded-md object-cover" />
              <p className="mt-2 truncate text-[11px] font-medium">{product.name}</p>
              <div className="mt-0.5 flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="text-foreground">{product.price}</span>
                <span className="flex items-center gap-0.5">
                  <Star className="size-2.5 fill-current" />
                  {product.rating}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        data-stagger
        style={{ "--delay": "2200ms" } as React.CSSProperties}
        className="mt-auto flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 py-2 pr-2 pl-4"
      >
        <span className="flex-1 text-sm text-muted-foreground">Add the Nova to my cart</span>
        <span className="grid size-8 place-items-center rounded-lg bg-foreground text-background">
          <ArrowUp className="size-4" />
        </span>
      </div>
    </div>
  );
}

function BrowserPanel() {
  return (
    <div className="flex flex-col border-t border-white/5 bg-black/20 lg:border-t-0">
      {/* Browser toolbar */}
      <div className="flex items-center gap-3 border-b border-white/5 px-4 py-2.5">
        <RotateCw className="size-3.5 text-muted-foreground" />
        <div className="flex flex-1 items-center gap-2 truncate rounded-md bg-white/5 px-3 py-1.5 text-xs text-muted-foreground">
          <Lock className="size-3 shrink-0" />
          <span className="truncate">target.com/s?searchTerm=wireless+headphones</span>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-red-500/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-red-300">
          <span className="size-1.5 animate-pulse rounded-full bg-red-400" />
          Live
        </span>
        <span className="hidden items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-medium sm:flex">
          <Hand className="size-3" />
          Take control
        </span>
      </div>

      {/* Fake store page */}
      <div className="relative flex-1 overflow-hidden p-5">
        <div className="flex flex-wrap gap-2">
          {["Under $150", "Wireless", "Over-ear", "4★ & up"].map((chip) => (
            <span key={chip} className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-muted-foreground">
              {chip}
            </span>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {products.map((product, i) => (
            <div
              key={product.name}
              className={`rounded-lg border bg-white/[0.02] p-2.5 ${i === 0 ? "border-brand/60 shadow-[0_0_30px_-10px] shadow-brand" : "border-white/5"}`}
            >
              <Image src={product.image} alt="" sizes="200px" className="aspect-square rounded-md object-cover" />
              <div className="mt-2.5 h-2 w-4/5 rounded bg-white/15" />
              <p className="mt-2 text-xs font-medium">{product.price}</p>
            </div>
          ))}
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-lg border border-white/5 p-2.5">
              <div className="skeleton aspect-square rounded-md" />
              <div className="skeleton mt-2.5 h-2 w-4/5 rounded" />
              <div className="skeleton mt-2 h-2 w-1/3 rounded" />
            </div>
          ))}
        </div>

        {/* Agent cursor */}
        <svg viewBox="0 0 24 24" className="animate-cursor pointer-events-none absolute top-0 left-0 size-5 drop-shadow-[0_0_8px_rgba(140,207,255,0.8)]" aria-hidden>
          <path d="M4 2v18l5-5 3.5 7 3-1.5L12 13.5h7L4 2Z" fill="#8ccfff" stroke="#05070a" strokeWidth="1.2" />
        </svg>

        <div className="glass absolute inset-x-5 bottom-5 flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs">
          <span className="size-1.5 animate-pulse rounded-full bg-brand" />
          <span className="text-muted-foreground">
            Reading reviews for <span className="text-foreground">Nova ANC Over-Ear</span>…
          </span>
        </div>
      </div>
    </div>
  );
}
