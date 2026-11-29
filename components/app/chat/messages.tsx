import Image from "next/image";
import type { FunctionReturnType } from "convex/server";
import { AlertTriangle, Check, ChevronDown, ExternalLink, Hand, Loader2, RotateCw, ShoppingCart, Star, X } from "lucide-react";
import type { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { cn, formatDuration, formatPrice, formatTime } from "@/lib/utils";

export type Chat = NonNullable<FunctionReturnType<typeof api.conversations.get>>;
export type ChatMessage = Chat["messages"][number];
export type Product = Chat["products"][number];
type Run = NonNullable<ChatMessage["run"]>;
type Products = Map<Id<"products">, Product>;
type RunStep = { label: string; status: "done" | "active" | "error" };
type NoticeData = { kind: "help" | "error"; text: string };

export type MessageActions = {
  onTakeControl: () => void;
  onRetry: () => void;
  onCheckout: () => void;
  onAddToCart: (product: Product) => void;
};

/** The last step of a live run is the one in progress. */
function stepsOf(run: Run): RunStep[] {
  const steps = run.steps.map((step, i): RunStep => ({
    label: step.label,
    status: step.kind === "error" ? "error" : run.status === "running" && i === run.steps.length - 1 ? "active" : "done",
  }));
  if (run.status === "cancelled") steps.push({ label: "Stopped by you", status: "error" });
  return steps;
}

function noticeOf(run: Run): NoticeData | undefined {
  if (run.status === "paused_for_user" && run.helpRequest) return { kind: "help", text: run.helpRequest };
  if (run.status === "failed") {
    const refund = run.countsTowardQuota ? "" : " This run wasn’t counted against your monthly runs.";
    return { kind: "error", text: `${run.error ?? "Something went wrong."}${refund}` };
  }
}

export function MessageItem({
  message,
  products,
  isLatest,
  actions,
}: {
  message: ChatMessage;
  products: Products;
  isLatest: boolean;
  actions: MessageActions;
}) {
  if (message.role === "user") {
    return (
      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-white/[0.08] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap">
        {message.text}
      </div>
    );
  }

  const { run } = message;
  const steps = run ? stepsOf(run) : [];
  const duration = run?.endedAt ? formatDuration(run.endedAt - run.startedAt) : undefined;
  const isWorking = run?.status === "running" && !message.text;
  const notice = run && noticeOf(run);
  const pick = (ids?: Id<"products">[]) => (ids ?? []).flatMap((id) => products.get(id) ?? []);

  return (
    <div className="flex gap-3">
      <AgentAvatar />
      <div className="min-w-0 flex-1 space-y-4">
        {steps.length > 0 && <RunSteps steps={steps} duration={duration} />}
        {isWorking && <TypingDots />}
        {message.text && <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">{message.text}</p>}
        {message.productIds && (
          <ProductGrid items={pick(message.productIds)} bestPickId={message.bestPickId} onAddToCart={actions.onAddToCart} />
        )}
        {message.comparisonIds && <ComparisonTable items={pick(message.comparisonIds)} />}
        {message.cart && <CartSummary items={message.cart} products={products} onCheckout={actions.onCheckout} />}
        {notice && <Notice notice={notice} actions={actions} showAction={isLatest} />}
      </div>
    </div>
  );
}

function AgentAvatar() {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5">
      <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden>
        <path d="M12 2 2 22h4.5L12 10l5.5 12H22L12 2Z" fill="currentColor" />
        <path d="M9.2 22 12 16l2.8 6H9.2Z" className="fill-brand" />
      </svg>
    </span>
  );
}

function TypingDots() {
  return (
    <span className="flex gap-1" aria-label="Agent is working">
      {[0, 150, 300].map((delay) => (
        <span key={delay} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </span>
  );
}

function StepIcon({ status }: { status: RunStep["status"] }) {
  if (status === "active") return <Loader2 className="size-3.5 animate-spin text-brand" />;
  if (status === "error")
    return (
      <span className="grid size-3.5 place-items-center rounded-full bg-red-400/15 text-red-300">
        <X className="size-2.5" strokeWidth={3} />
      </span>
    );
  return (
    <span className="grid size-3.5 place-items-center rounded-full bg-brand/15 text-brand">
      <Check className="size-2.5" strokeWidth={3} />
    </span>
  );
}

/** Browsing activity. Live runs show every step; finished runs collapse into one line. */
function RunSteps({ steps, duration }: { steps: RunStep[]; duration?: string }) {
  const list = (
    <ul className="space-y-2 pt-2">
      {steps.map((step, i) => (
        <li key={i} className="flex items-center gap-2.5 text-xs text-muted-foreground">
          <StepIcon status={step.status} />
          <span className={cn(step.status === "active" && "text-foreground", step.status === "error" && "text-red-300")}>{step.label}</span>
        </li>
      ))}
    </ul>
  );

  if (!duration) return <div className="rounded-xl border border-white/5 bg-black/20 px-4 pt-1 pb-3">{list}</div>;

  return (
    <details className="group rounded-xl border border-white/5 bg-black/20 px-4 py-2.5">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
        <StepIcon status={steps.some((s) => s.status === "error") ? "error" : "done"} />
        Browsed for {duration} · {steps.length} steps
        <ChevronDown className="ml-auto size-3.5 transition-transform group-open:rotate-180" />
      </summary>
      {list}
    </details>
  );
}

function ProductImage({ product, size, className }: { product: Product; size: number; className: string }) {
  if (!product.imageUrl) return <div className={cn(className, "bg-white/5")} />;
  // Unoptimized: product images can come from any host the store uses.
  return <Image src={product.imageUrl} alt="" width={size} height={size} className={className} unoptimized />;
}

function ProductGrid({
  items,
  bestPickId,
  onAddToCart,
}: {
  items: Product[];
  bestPickId?: Id<"products">;
  onAddToCart: (product: Product) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-2">
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((product) => (
          <article
            key={product._id}
            className={cn(
              "group relative flex flex-col rounded-xl border p-2.5 transition-colors",
              product._id === bestPickId ? "border-brand/50 bg-brand/[0.04]" : "border-white/8 bg-white/[0.02] hover:border-white/15",
            )}
          >
            {product._id === bestPickId && (
              <span className="absolute top-4 left-4 z-10 rounded bg-brand px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-background">
                Best pick
              </span>
            )}
            <ProductImage product={product} size={400} className="aspect-square rounded-lg bg-white object-contain" />
            <h4 className="mt-3 line-clamp-2 text-sm leading-snug font-medium">{product.title}</h4>
            <div className="mt-1.5 flex items-center justify-between text-sm">
              <span className="font-semibold">{formatPrice(product.price)}</span>
              {product.rating !== undefined && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="size-3 fill-current text-amber-300" />
                  {product.rating}
                  {product.reviewCount !== undefined && ` (${product.reviewCount.toLocaleString()})`}
                </span>
              )}
            </div>
            <div className="mt-3 flex gap-1.5">
              <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={() => onAddToCart(product)}>
                <ShoppingCart />
                Add to cart
              </Button>
              <Button asChild variant="ghost" size="icon-sm" aria-label={`Open ${product.title} on Target`}>
                <a href={product.url} target="_blank" rel="noreferrer">
                  <ExternalLink />
                </a>
              </Button>
            </div>
          </article>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Prices as of {formatTime(items[0]._creationTime)}</p>
    </div>
  );
}

function ComparisonTable({ items }: { items: Product[] }) {
  if (items.length === 0) return null;
  const specKeys = [...new Set(items.flatMap((p) => Object.keys(p.specs ?? {})))];
  const rows: { label: string; value: (p: Product) => string }[] = [
    { label: "Price", value: (p) => formatPrice(p.price) },
    { label: "Rating", value: (p) => (p.rating !== undefined ? `${p.rating} ★` : "—") },
    ...specKeys.map((key) => ({ label: key, value: (p: Product) => p.specs?.[key] ?? "—" })),
  ];

  return (
    <div className="overflow-x-auto rounded-xl border border-white/8">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/8">
            <th className="w-1/3 p-3" />
            {items.map((p) => (
              <th key={p._id} className="p-3 text-left font-medium">
                <div className="flex items-center gap-2.5">
                  <ProductImage product={p} size={72} className="size-9 rounded-md bg-white object-contain" />
                  <span className="line-clamp-2 text-xs leading-snug">{p.title}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-white/5 last:border-0">
              <td className="p-3 text-xs text-muted-foreground">{row.label}</td>
              {items.map((p) => (
                <td key={p._id} className="p-3 text-sm">
                  {row.value(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CartSummary({
  items,
  products,
  onCheckout,
}: {
  items: NonNullable<ChatMessage["cart"]>;
  products: Products;
  onCheckout: () => void;
}) {
  const lines = items.flatMap((item) => {
    const product = products.get(item.productId);
    return product ? [{ ...item, product }] : [];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <ShoppingCart className="size-4 text-brand" />
        Your Target cart
      </div>
      <ul className="mt-3 space-y-3">
        {lines.map(({ productId, quantity, product: p }) => {
          return (
            <li key={productId} className="flex items-center gap-3">
              <ProductImage product={p} size={88} className="size-11 rounded-lg bg-white object-contain" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{p.title}</p>
                <p className="text-xs text-muted-foreground">Qty {quantity}</p>
              </div>
              <span className="text-sm font-medium">{formatPrice(p.price * quantity)}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-sm">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-semibold">{formatPrice(subtotal)}</span>
      </div>
      <Button onClick={onCheckout} className="mt-4 h-10 w-full gap-2">
        <Hand />
        Go to checkout
      </Button>
      <p className="mt-2 text-center text-xs text-muted-foreground">You finish checkout yourself in the live browser.</p>
    </div>
  );
}

function Notice({ notice, actions, showAction }: { notice: NoticeData; actions: MessageActions; showAction: boolean }) {
  const help = notice.kind === "help";
  return (
    <div className={cn("rounded-xl border p-4", help ? "border-amber-400/30 bg-amber-400/[0.06]" : "border-red-400/25 bg-red-400/[0.06]")}>
      <div className="flex gap-3">
        {help ? <Hand className="mt-0.5 size-4 shrink-0 text-amber-300" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-300" />}
        <p className="text-sm leading-relaxed text-foreground/90">{notice.text}</p>
      </div>
      {showAction && (
        <Button onClick={help ? actions.onTakeControl : actions.onRetry} variant="outline" size="sm" className="mt-3 ml-7 gap-1.5">
          {help ? <Hand /> : <RotateCw />}
          {help ? "Take control" : "Try again"}
        </Button>
      )}
    </div>
  );
}
