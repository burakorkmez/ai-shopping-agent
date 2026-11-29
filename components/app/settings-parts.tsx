"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { useAction } from "convex/react";
import { Sparkles } from "lucide-react";
import { api } from "@/convex/_generated/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { UpgradeDialog } from "@/components/app/upgrade-dialog";
import { errorMessage, useAuthedQuery } from "@/lib/convex";

export function AccountRow() {
  const { user } = useUser();
  const { openUserProfile } = useClerk();

  return (
    <div className="flex flex-wrap items-center gap-4">
      {user ? (
        // eslint-disable-next-line @next/next/no-img-element -- Clerk-hosted avatar
        <img src={user.imageUrl} alt="" className="size-12 rounded-full" />
      ) : (
        <div className="skeleton size-12 rounded-full" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{user?.fullName ?? user?.username ?? "—"}</p>
        <p className="truncate text-sm text-muted-foreground">{user?.primaryEmailAddress?.emailAddress ?? " "}</p>
      </div>
      <Button variant="outline" onClick={() => openUserProfile()}>
        Manage account
      </Button>
    </div>
  );
}

/** Upgrade on Free; the Stripe Customer Portal on Pro. */
export function PlanActions() {
  const usage = useAuthedQuery(api.users.me, {});
  const createPortal = useAction(api.stripe.createPortal);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  if (!usage) return null;

  if (usage.plan === "free") {
    return (
      <UpgradeDialog>
        <Button className="gap-2">
          <Sparkles />
          Upgrade to Pro
        </Button>
      </UpgradeDialog>
    );
  }

  return (
    <div className="text-right">
      <Button
        variant="outline"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError(undefined);
          try {
            window.location.assign(await createPortal({}));
          } catch (e) {
            setError(errorMessage(e));
            setPending(false);
          }
        }}
      >
        {pending ? "Opening…" : "Manage billing"}
      </Button>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}

/** Deleting the Clerk user triggers the `user.deleted` webhook, which cancels billing and removes the data. */
export function DeleteAccountButton() {
  const { user } = useUser();
  const router = useRouter();
  return (
    <ConfirmButton
      label="Delete account"
      title="Delete your account?"
      description="This permanently deletes your account, all conversations and your saved Target session, and cancels any subscription. This can’t be undone."
      confirmLabel="Delete account"
      onConfirm={async () => {
        await user?.delete();
        router.push("/");
      }}
    />
  );
}

/** A button that asks for confirmation before a destructive action. */
export function ConfirmButton({
  label,
  title,
  description,
  confirmLabel,
  onConfirm,
}: {
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm?: () => void | Promise<void>;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
