"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const features = ["200 agent runs per month", "Live browser view and takeover", "Your cart saved between chats", "Cancel anytime"];

export function UpgradeDialog({ children }: { children: React.ReactNode }) {
  const [yearly, setYearly] = useState(false);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-semibold uppercase tracking-tight">Upgrade to Pro</DialogTitle>
          <DialogDescription>More runs for people who shop with their agent every week.</DialogDescription>
        </DialogHeader>

        <div className="flex w-fit rounded-full border border-white/10 p-1 text-xs font-semibold">
          {[false, true].map((isYearly) => (
            <button
              key={String(isYearly)}
              type="button"
              onClick={() => setYearly(isYearly)}
              className={cn(
                "rounded-full px-4 py-1.5 transition",
                yearly === isYearly ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isYearly ? "Yearly · 2 months free" : "Monthly"}
            </button>
          ))}
        </div>

        <p className="flex items-baseline gap-2">
          <span className="font-display text-4xl font-semibold">{yearly ? "$190" : "$19"}</span>
          <span className="text-sm text-muted-foreground">{yearly ? "per year" : "per month"}</span>
        </p>

        <ul className="space-y-2.5">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-3 text-sm">
              <Check className="size-4 text-brand" />
              {feature}
            </li>
          ))}
        </ul>

        {/* Stripe Checkout redirect goes here once billing is wired up. */}
        <DialogClose asChild>
          <Button size="lg" className="mt-2 h-11 w-full">
            Continue to checkout
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
