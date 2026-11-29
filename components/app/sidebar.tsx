"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { UserButton } from "@clerk/nextjs";
import { Menu, Plus, Settings, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { StatusDot } from "@/components/app/status";
import { UpgradeDialog } from "@/components/app/upgrade-dialog";
import { UsageMeter } from "@/components/app/usage-meter";
import { api } from "@/convex/_generated/api";
import { useAuthedQuery } from "@/lib/convex";
import { cn } from "@/lib/utils";

const groups = ["Today", "Yesterday", "Previous 7 days", "Older"] as const;

function groupOf(ts: number): (typeof groups)[number] {
  const today = new Date().setHours(0, 0, 0, 0);
  const day = 24 * 60 * 60 * 1000;
  if (ts >= today) return "Today";
  if (ts >= today - day) return "Yesterday";
  if (ts >= today - 7 * day) return "Previous 7 days";
  return "Older";
}

// usePathname() must sit under Suspense on dynamic routes (cacheComponents); the fallback is the same list without highlighting.
function ActiveConversationList({ onNavigate }: { onNavigate?: () => void }) {
  return <ConversationList activePath={usePathname()} onNavigate={onNavigate} />;
}

function ConversationList({ activePath, onNavigate }: { activePath: string | null; onNavigate?: () => void }) {
  const conversations = useAuthedQuery(api.conversations.list, {});

  if (conversations === undefined) {
    return (
      <div className="mt-5 flex-1 space-y-2 px-5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-4 rounded" />
        ))}
      </div>
    );
  }
  if (conversations.length === 0) {
    return <p className="mt-5 flex-1 px-5 text-sm text-muted-foreground">Your conversations will show up here.</p>;
  }

  return (
    <nav className="mt-5 flex-1 space-y-5 overflow-y-auto px-3" aria-label="Conversations">
      {groups.map((group) => {
        const items = conversations.filter((c) => groupOf(c.lastMessageAt) === group);
        if (items.length === 0) return null;
        return (
          <div key={group}>
            <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">{group}</p>
            <ul className="space-y-0.5">
              {items.map((conversation) => {
                const href = `/chat/${conversation._id}`;
                const active = activePath === href;
                return (
                  <li key={conversation._id}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-foreground",
                        active && "bg-sidebar-accent text-foreground",
                      )}
                    >
                      <span className="flex-1 truncate">{conversation.title}</span>
                      <StatusDot status={conversation.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const usage = useAuthedQuery(api.users.me, {});
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center px-5">
        <Logo href="/chat" />
      </div>

      <div className="px-3">
        <Button asChild variant="outline" className="h-9 w-full justify-start gap-2">
          <Link href="/chat" onClick={onNavigate}>
            <Plus />
            New chat
          </Link>
        </Button>
      </div>

      <Suspense fallback={<ConversationList activePath={null} onNavigate={onNavigate} />}>
        <ActiveConversationList onNavigate={onNavigate} />
      </Suspense>

      <div className="space-y-4 border-t border-sidebar-border p-4">
        <UsageMeter />
        {usage?.plan === "free" && (
          <UpgradeDialog>
            <Button size="sm" className="h-8 w-full gap-2">
              <Sparkles />
              Upgrade to Pro
            </Button>
          </UpgradeDialog>
        )}
        <div className="flex items-center justify-between gap-2 pt-1">
          <UserButton showName />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild variant="ghost" size="icon" aria-label="Settings">
                <Link href="/settings" onClick={onNavigate}>
                  <Settings />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Settings</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

/** Fixed sidebar on desktop. */
export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
      <SidebarContent />
    </aside>
  );
}

/** Top bar with a slide-out sidebar on smaller screens. */
export function MobileHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-3 lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Open menu">
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <Logo href="/chat" />
      <Button asChild variant="ghost" size="icon" aria-label="New chat">
        <Link href="/chat">
          <Plus />
        </Link>
      </Button>
    </header>
  );
}
