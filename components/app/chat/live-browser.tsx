import { ArrowLeft, ArrowRight, Bot, Hand, Lock, Moon, RotateCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BrowserState } from "@/convex/lib";
import { cn } from "@/lib/utils";

type Props = {
  state: BrowserState;
  /** What the agent is doing right now (its latest step). */
  activity?: string;
  /** What the agent asked the user to do, when it's waiting. */
  helpRequest?: string;
  /** Browserbase live view of the user's browser. Only the owner ever receives it. */
  liveViewUrl?: string;
  onTakeControl: () => void;
  onHandBack: () => void;
  onClose: () => void;
};

/**
 * The Browserbase live view. Read-only while the agent drives; otherwise the user can use it
 * (sign in, address, payment). It stays open until the user closes it.
 */
export function LiveBrowser({ state, activity, helpRequest, liveViewUrl, onTakeControl, onHandBack, onClose }: Props) {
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
          <span className="truncate">target.com</span>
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
        {state !== "asleep" && (
          <Button onClick={onClose} variant="ghost" size="sm" className="gap-1.5" aria-label="Close browser">
            <X />
            <span className="hidden xl:inline">Close browser</span>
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

        {state !== "asleep" &&
          (liveViewUrl ? (
            <iframe
              src={liveViewUrl}
              title="Live browser"
              sandbox="allow-same-origin allow-scripts"
              allow="clipboard-read; clipboard-write"
              className={cn("size-full", state === "agent" && "pointer-events-none")}
            />
          ) : (
            <div className="skeleton size-full" />
          ))}

        {state === "agent" && (
          <>
            {/* Blocks input while the agent drives */}
            <div className="absolute inset-0 z-10 cursor-not-allowed" />
            {activity && (
              <div className="glass absolute inset-x-4 bottom-4 z-10 flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs">
                <span className="size-1.5 animate-pulse rounded-full bg-brand" />
                <span className="text-foreground/90">{activity}</span>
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
            body={`${helpRequest ?? "Take control to continue."} You type straight into the store, so we never see your password.`}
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
    idle: { label: "Open", className: "bg-white/10 text-foreground", dot: "bg-emerald-400" },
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
