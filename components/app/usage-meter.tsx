"use client";

import { api } from "@/convex/_generated/api";
import { Progress } from "@/components/ui/progress";
import { useAuthedQuery } from "@/lib/convex";
import { formatDate } from "@/lib/utils";

export function UsageMeter() {
  const usage = useAuthedQuery(api.users.me, {});
  if (!usage) return <div className="skeleton h-13 rounded-md" />;

  const left = usage.limit - usage.used;
  const resetsOn = formatDate(usage.resetsAt);
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium">{usage.plan === "pro" ? "Pro" : "Free"} plan</span>
        <span className="text-muted-foreground">
          {usage.used} / {usage.limit} runs
        </span>
      </div>
      <Progress value={(usage.used / usage.limit) * 100} className="h-1.5" />
      <p className="text-xs text-muted-foreground">
        {left > 0 ? `${left} left · resets ${resetsOn}` : `Out of runs · resets ${resetsOn}`}
      </p>
    </div>
  );
}
