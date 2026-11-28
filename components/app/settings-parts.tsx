"use client";

import { useClerk, useUser } from "@clerk/nextjs";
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

/** A button that asks for confirmation before a destructive action. */
export function ConfirmButton({
  label,
  title,
  description,
  confirmLabel,
}: {
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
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
          {/* Wired to Convex / Clerk once the backend exists. */}
          <AlertDialogAction variant="destructive">{confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
