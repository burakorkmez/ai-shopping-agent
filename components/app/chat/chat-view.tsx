"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { Hand, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { BrowserState, ConversationStatus } from "@/convex/lib";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge, StatusDot } from "@/components/app/status";
import { Composer } from "@/components/app/chat/composer";
import { LiveBrowser } from "@/components/app/chat/live-browser";
import { MessageItem, type Chat, type MessageActions } from "@/components/app/chat/messages";
import { errorMessage, useAuthedQuery } from "@/lib/convex";

const promptSuggestions = [
  "Find wireless headphones under $150",
  "Compare the best-rated air fryers",
  "A birthday gift for a 10-year-old, around $40",
  "Restock my usual paper towels",
];

/**
 * One conversation: chat on the left, live browser on the right (tabs on mobile).
 * Without an id it's a new chat; the first message creates the conversation.
 */
export function ChatView({ conversationId }: { conversationId?: string }) {
  const chat = useAuthedQuery(api.conversations.get, conversationId ? { conversationId } : "skip");
  const me = useAuthedQuery(api.users.me, {});
  const router = useRouter();
  const send = useMutation(api.conversations.send);
  const stop = useMutation(api.runs.stop);
  const takeControl = useMutation(api.runs.takeControl);
  const handBack = useMutation(api.runs.handBack);
  const retry = useMutation(api.runs.retry);
  const addToCart = useMutation(api.runs.addToCart);
  const closeBrowser = useMutation(api.runs.closeBrowser);
  const [tab, setTab] = useState("chat");
  const [error, setError] = useState<string>();

  if (conversationId && chat === undefined) return <ChatSkeleton />;
  if (conversationId && chat === null) return <ConversationNotFound />;

  /** Runs a mutation, showing its error under the composer. Resolves whether it worked. */
  async function attempt(action: () => Promise<unknown>) {
    setError(undefined);
    try {
      await action();
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    }
  }

  const runId = chat?.latestRunId;
  // A new chat has no conversation yet, but the user's browser may still be open.
  const liveViewUrl = chat?.liveViewUrl ?? (me && "liveViewUrl" in me ? me.liveViewUrl : undefined);
  const browser: BrowserState = chat?.browser ?? (liveViewUrl ? "idle" : "asleep");
  const latestRun = chat?.messages.findLast((m) => m.runId === runId)?.run;

  const onSend = (text: string) =>
    attempt(async () => {
      const id = await send({ conversationId: chat?._id, text });
      if (!chat) router.push(`/chat/${id}`);
    });

  const onTakeControl = () => {
    if (runId) void attempt(() => takeControl({ runId }));
    setTab("browser");
  };

  const actions: MessageActions = {
    onTakeControl,
    onRetry: () => chat && void attempt(() => retry({ conversationId: chat._id })),
    // Browser integration: open Target checkout in the live view, under the user's control.
    onCheckout: () => setTab("browser"),
    onAddToCart: (product) => void attempt(() => addToCart({ productId: product._id })),
  };

  const chatPanel = (
    <ChatPanel
      chat={chat ?? undefined}
      browser={browser}
      error={error}
      actions={actions}
      onSend={onSend}
      onStop={() => runId && void attempt(() => stop({ runId }))}
    />
  );
  const liveBrowser = (
    <LiveBrowser
      state={browser}
      activity={latestRun?.status === "running" ? latestRun.steps.at(-1)?.label : undefined}
      helpRequest={latestRun?.helpRequest}
      liveViewUrl={liveViewUrl}
      onTakeControl={onTakeControl}
      onHandBack={() => runId && void attempt(() => handBack({ runId }))}
      onClose={() => void attempt(() => closeBrowser({}))}
    />
  );

  return (
    <>
      {/* Desktop: resizable split */}
      <div className="hidden min-h-0 flex-1 lg:flex">
        <ResizablePanelGroup>
          <ResizablePanel defaultSize="44" minSize="32">
            {chatPanel}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="56" minSize="36">
            {liveBrowser}
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile and tablet: Chat / Browser tabs */}
      <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 gap-0 lg:hidden">
        <div className="border-b border-border px-3 py-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="browser" className="gap-2">
              Browser
              {(browser === "agent" || browser === "waiting") && (
                <StatusDot status={browser === "agent" ? "running" : "paused"} />
              )}
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="chat" className="min-h-0 flex-1">
          {chatPanel}
        </TabsContent>
        <TabsContent value="browser" className="min-h-0 flex-1">
          {liveBrowser}
        </TabsContent>
      </Tabs>
    </>
  );
}

type ChatPanelProps = {
  chat?: Chat;
  browser: BrowserState;
  error?: string;
  actions: MessageActions;
  onSend: (text: string) => Promise<boolean>;
  onStop: () => void;
};

function ChatPanel({ chat, browser, error, actions, onSend, onStop }: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const messages = chat?.messages ?? [];
  const status: ConversationStatus = chat?.status ?? "idle";
  const userInControl = browser === "user";
  const products = new Map(chat?.products.map((p) => [p._id, p]));

  // Keep the newest message in view.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length]);

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-5">
        <h1 className="min-w-0 flex-1 truncate text-sm font-medium">{chat?.title ?? "New chat"}</h1>
        {userInControl ? (
          <span className="flex items-center gap-2 rounded-full border border-white/10 px-2.5 py-1 text-xs font-medium text-brand">
            <Hand className="size-3" />
            You’re in control
          </span>
        ) : (
          <StatusBadge status={status} />
        )}
        {chat && <ConversationMenu conversationId={chat._id} title={chat.title} />}
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyState onPick={onSend} />
        ) : (
          <div className="mx-auto max-w-2xl space-y-6 px-5 py-6">
            {messages.map((message) => (
              <MessageItem
                key={message._id}
                message={message}
                products={products}
                isLatest={message.runId !== undefined && message.runId === chat?.latestRunId}
                actions={actions}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto w-full max-w-2xl px-4 pb-4">
        <Composer running={status === "running" && !userInControl} onSend={onSend} onStop={onStop} />
        {error && <p className="mt-2 px-1 text-xs text-red-300">{error}</p>}
      </div>
    </div>
  );
}

function ConversationMenu({ conversationId, title }: { conversationId: Id<"conversations">; title: string }) {
  const router = useRouter();
  const rename = useMutation(api.conversations.rename);
  const remove = useMutation(api.conversations.remove);
  const [dialog, setDialog] = useState<"rename" | "delete" | null>(null);
  const [name, setName] = useState(title);
  const close = (open: boolean) => !open && setDialog(null);

  return (
    <>
      {/* Non-modal so the dialogs it opens get focus back correctly. */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Conversation options">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={() => {
              setName(title);
              setDialog("rename");
            }}
          >
            <Pencil />
            Rename
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setDialog("delete")}>
            <Trash2 />
            Delete conversation
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialog === "rename"} onOpenChange={close}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Rename conversation</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await rename({ conversationId, title: name });
              setDialog(null);
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              autoFocus
              aria-label="Conversation name"
              className="h-10 w-full rounded-lg border border-white/10 bg-surface px-3 text-sm outline-none focus:border-white/25"
            />
            <Button type="submit" className="mt-4 w-full" disabled={!name.trim()}>
              Save
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={dialog === "delete"} onOpenChange={close}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              Its messages and product results are deleted for good. Your Target cart isn’t affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                // Leave first so the page doesn't flash "not found".
                router.push("/chat");
                void remove({ conversationId });
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
      <h2 className="font-display text-3xl font-semibold uppercase tracking-tight sm:text-4xl">
        What are we <span className="text-chrome">shopping for?</span>
      </h2>
      <p className="mt-3 max-w-sm text-sm text-muted-foreground">
        Your agent searches Target in a real browser you can watch live.
      </p>
      <div className="mt-8 grid w-full max-w-lg gap-2 sm:grid-cols-2">
        {promptSuggestions.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onPick(prompt)}
            className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3 text-left text-sm text-foreground/80 transition-colors hover:border-white/20 hover:text-foreground"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex flex-1 flex-col gap-6 p-6 lg:max-w-[44%] lg:border-r lg:border-border">
        <div className="skeleton h-5 w-48 rounded" />
        <div className="skeleton ml-auto h-10 w-2/3 rounded-2xl" />
        <div className="skeleton h-24 w-full rounded-xl" />
        <div className="skeleton h-40 w-full rounded-xl" />
      </div>
      <div className="hidden flex-1 p-3 lg:block">
        <div className="skeleton h-full w-full rounded-xl" />
      </div>
    </div>
  );
}

function ConversationNotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="font-display text-2xl font-semibold uppercase tracking-tight">Conversation not found</h1>
      <p className="max-w-sm text-sm text-muted-foreground">It may have been deleted, or the link is wrong.</p>
      <Button asChild>
        <Link href="/chat">Start a new chat</Link>
      </Button>
    </div>
  );
}
