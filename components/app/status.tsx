import type { ConversationStatus } from "@/lib/fake-data";
import { cn } from "@/lib/utils";

const statusStyles: Record<Exclude<ConversationStatus, "idle">, { dot: string; label: string; text: string }> = {
  running: { dot: "bg-brand", label: "Browsing", text: "text-brand" },
  paused: { dot: "bg-amber-400", label: "Needs you", text: "text-amber-300" },
  failed: { dot: "bg-red-400", label: "Failed", text: "text-red-300" },
};

export function StatusDot({ status, className }: { status: ConversationStatus; className?: string }) {
  if (status === "idle") return null;
  const { dot, label } = statusStyles[status];
  return (
    <span className={cn("relative flex size-2 shrink-0", className)} aria-label={label}>
      {status === "running" && <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-75", dot)} />}
      <span className={cn("relative inline-flex size-2 rounded-full", dot)} />
    </span>
  );
}

export function StatusBadge({ status }: { status: ConversationStatus }) {
  if (status === "idle") return null;
  const { label, text } = statusStyles[status];
  return (
    <span className={cn("flex items-center gap-2 rounded-full border border-white/10 px-2.5 py-1 text-xs font-medium", text)}>
      <StatusDot status={status} />
      {label}
    </span>
  );
}
