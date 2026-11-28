import Image from "next/image";
import { ArrowLeft, ArrowRight, Bot, Hand, Lock, Moon, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type BrowserState, type Conversation, type Product } from "@/lib/fake-data";
import { cn } from "@/lib/utils";

type Props = {
  browser: Conversation["browser"];
  products: Product[];
  onTakeControl: () => void;
  onHandBack: () => void;
};

/**
 * Stand-in for the Browserbase live view. The real version renders the session's
 * debugger URL in an iframe; the overlays and controls around it stay the same.
 */
export function LiveBrowser({ browser, products, onTakeControl, onHandBack }: Props) {
  const { state } = browser;

  return (
    <div className="flex h-full flex-col bg-black/20">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
        <div className="hidden items-center gap-2 text-muted-foreground sm:flex">
          <ArrowLeft className="size-4" />
          <ArrowRight className="size-4" />
          <RotateCw className="size-3.5" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md bg-white/5 px-3 py-1.5 text-xs text-muted-foreground">
          <Lock className="size-3 shrink-0" />
          <span className="truncate">{browser.url}</span>
        </div>
        <StateBadge state={state} />
        {(state === "agent" || state === "waiting") && (
          <Button onClick={onTakeControl} variant={state === "waiting" ? "default" : "outline"} size="sm" className="gap-1.5">
            <Hand />
            Take control
          </Button>
        )}
        {state === "user" && (
          <Button onClick={onHandBack} size="sm" className="gap-1.5">
            <Bot />
            Hand back
          </Button>
        )}
      </div>

      <div className="relative m-3 flex-1 overflow-hidden rounded-xl border border-white/8 bg-[#0a0d12]">
        {/* Viewport ring shows who is driving */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-20 rounded-xl transition-shadow",
            state === "user" && "shadow-[inset_0_0_0_2px] shadow-brand",
            state === "waiting" && "shadow-[inset_0_0_0_2px] shadow-amber-400/60",
          )}
        />

        {browser.page === "sign-in" ? <MockSignIn /> : <MockResults products={products} loading={state === "agent" && products.length === 0} />}

        {state === "agent" && (
          <>
            {/* Blocks input while the agent drives */}
            <div className="absolute inset-0 z-10 cursor-not-allowed" />
            <svg viewBox="0 0 24 24" className="animate-cursor pointer-events-none absolute top-0 left-0 z-10 size-5 drop-shadow-[0_0_8px_rgba(140,207,255,0.8)]" aria-hidden>
              <path d="M4 2v18l5-5 3.5 7 3-1.5L12 13.5h7L4 2Z" fill="#8ccfff" stroke="#05070a" strokeWidth="1.2" />
            </svg>
            {browser.activity && (
              <div className="glass absolute inset-x-4 bottom-4 z-10 flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs">
                <span className="size-1.5 animate-pulse rounded-full bg-brand" />
                <span className="text-foreground/90">{browser.activity}</span>
              </div>
            )}
          </>
        )}

        {state === "user" && (
          <div className="glass absolute top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-xs">
            <Hand className="size-3.5 text-brand" />
            You’re in control. Your agent is paused.
          </div>
        )}

        {state === "waiting" && (
          <Overlay
            icon={<Hand className="size-5 text-amber-300" />}
            title="Your agent needs you"
            body="Sign in to Target to continue. You type straight into the store, so we never see your password."
            action={
              <Button onClick={onTakeControl} className="gap-1.5">
                <Hand />
                Take control
              </Button>
            }
          />
        )}

        {state === "asleep" && (
          <Overlay
            icon={<Moon className="size-5 text-muted-foreground" />}
            title="Browser is asleep"
            body="It wakes up with your next message. Your cart is saved."
          />
        )}
      </div>
    </div>
  );
}

function StateBadge({ state }: { state: BrowserState }) {
  const styles: Record<BrowserState, { label: string; className: string; dot: string }> = {
    agent: { label: "Live", className: "bg-red-500/15 text-red-300", dot: "bg-red-400 animate-pulse" },
    waiting: { label: "Paused", className: "bg-amber-400/15 text-amber-300", dot: "bg-amber-400" },
    user: { label: "You", className: "bg-brand/15 text-brand", dot: "bg-brand" },
    asleep: { label: "Asleep", className: "bg-white/5 text-muted-foreground", dot: "bg-muted-foreground" },
  };
  const { label, className, dot } = styles[state];
  return (
    <span className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider", className)}>
      <span className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

function Overlay({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-background/70 p-6 backdrop-blur-sm">
      <div className="max-w-xs text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-full border border-white/10 bg-white/5">{icon}</span>
        <p className="mt-4 font-medium">{title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

function MockResults({ products, loading }: { products: Product[]; loading: boolean }) {
  const tiles = loading ? [] : products;
  return (
    <div className="h-full overflow-hidden p-5">
      <div className="skeleton h-9 w-full rounded-lg" />
      <div className="mt-4 flex flex-wrap gap-2">
        {["Under $150", "Wireless", "4★ & up"].map((chip) => (
          <span key={chip} className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-muted-foreground">
            {chip}
          </span>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-3">
        {tiles.map((p) => (
          <div key={p.id} className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5">
            <Image src={p.image} alt="" sizes="200px" className="aspect-square rounded-md object-cover" />
            <p className="mt-2.5 truncate text-xs">{p.title}</p>
            <p className="mt-1 text-xs font-medium">{formatPrice(p.price)}</p>
          </div>
        ))}
        {Array.from({ length: 6 - tiles.length }, (_, i) => (
          <div key={i} className="rounded-lg border border-white/5 p-2.5">
            <div className="skeleton aspect-square rounded-md" />
            <div className="skeleton mt-2.5 h-2 w-4/5 rounded" />
            <div className="skeleton mt-2 h-2 w-1/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MockSignIn() {
  return (
    <div className="grid h-full place-items-center p-6">
      <div className="w-full max-w-xs space-y-4 rounded-xl border border-white/8 bg-white/[0.02] p-6">
        <p className="text-sm font-medium">Sign in to your account</p>
        {["Email or phone", "Password"].map((label) => (
          <div key={label} className="space-y-1.5">
            <p className="text-xs text-muted-foreground">{label}</p>
            <div className="h-9 rounded-md border border-white/10 bg-white/[0.03]" />
          </div>
        ))}
        <div className="h-9 rounded-md bg-white/15" />
      </div>
    </div>
  );
}
