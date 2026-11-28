import { Progress } from "@/components/ui/progress";
import { usage } from "@/lib/fake-data";

export function UsageMeter() {
  const left = usage.limit - usage.used;
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium">{usage.plan} plan</span>
        <span className="text-muted-foreground">
          {usage.used} / {usage.limit} runs
        </span>
      </div>
      <Progress value={(usage.used / usage.limit) * 100} className="h-1.5" />
      <p className="text-xs text-muted-foreground">
        {left > 0 ? `${left} left · resets ${usage.resetsOn}` : `Out of runs · resets ${usage.resetsOn}`}
      </p>
    </div>
  );
}
