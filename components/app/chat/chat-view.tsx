"use client";

import { useEffect, useRef, useState } from "react";
import { Hand, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { MessageItem, type MessageActions } from "@/components/app/chat/messages";
import {
  products,
  promptSuggestions,
  type Conversation,
  type ConversationStatus,
  type Message,
  type RunStep,
} from "@/lib/fake-data";

const newBrowser: Conversation["browser"] = { state: "asleep", url: "target.com", page: "blank" };

/**
 * One conversation: chat on the left, live browser on the right (tabs on mobile).
 * State is local and fake for now; it will come from Convex subscriptions later.
 */
export function ChatView({ conversation }: { conversation?: Conversation }) {
  const [messages, setMessages] = useState<Message[]>(conversation?.messages ?? []);
  const [status, setStatus] = useState<ConversationStatus>(conversation?.status ?? "idle");
  const [browser, setBrowser] = useState(conversation?.browser ?? newBrowser);
  const [tab, setTab] = useState("chat");

  // The live view mock shows the products from the latest search.
  const lastSearch = messages.findLast((m) => m.role === "assistant" && m.productIds);
  const browserProducts = lastSearch?.role === "assistant" ? (lastSearch.productIds ?? []).map((id) => products[id]) : [];

  // Replace the agent's in-progress step (if any) in the latest assistant message.
  function updateLastRun(update: (steps: RunStep[]) => RunStep[], clearNotice = false) {
    setMessages((prev) => {
      const index = prev.findLastIndex((m) => m.role === "assistant");
      if (index === -1) return prev;
      const last = prev[index] as Extract<Message, { role: "assistant" }>;
      const next = { ...last, steps: update(last.steps ?? []), ...(clearNotice ? { notice: undefined } : {}) };
      return prev.with(index, next);
    });
  }

  function startRun(text?: string) {
    setMessages((prev) => [
      ...prev,
      ...(text ? [{ id: crypto.randomUUID(), role: "user" as const, text }] : []),
      { id: crypto.randomUUID(), role: "assistant", steps: [{ label: "Waking up your browser", status: "active" }] },
    ]);
    setStatus("running");
    setBrowser({ state: "agent", url: "target.com", activity: "Opening target.com…", page: "results" });
  }

  function stopRun() {
    updateLastRun((steps) => steps.map((s) => (s.status === "active" ? { label: "Stopped by you", status: "error" } : s)));
    setStatus("idle");
    setBrowser((b) => ({ ...b, state: "asleep", activity: undefined }));
  }

  function takeControl() {
    setBrowser((b) => ({ ...b, state: "user" }));
    setTab("browser");
  }

  function handBack() {
    updateLastRun(
      (steps) => [...steps.filter((s) => s.status !== "active"), { label: "Picking up where you left off", status: "active" }],
      true,
    );
    setStatus("running");
    setBrowser((b) => ({ ...b, state: "agent", activity: "Picking up where you left off…" }));
  }

  function checkout() {
    setBrowser({ state: "user", url: "target.com/checkout", page: "blank" });
    setTab("browser");
  }

  const actions: MessageActions = { onTakeControl: takeControl, onRetry: () => startRun(), onCheckout: checkout };
  const title = conversation?.title ?? "New chat";
  const userInControl = browser.state === "user";

  const chat = (
    <ChatPanel
      title={title}
      status={status}
      userInControl={userInControl}
      messages={messages}
      actions={actions}
      onSend={startRun}
      onStop={stopRun}
    />
  );
  const liveBrowser = (
    <LiveBrowser browser={browser} products={browserProducts} onTakeControl={takeControl} onHandBack={handBack} />
  );

  return (
    <>
      {/* Desktop: resizable split */}
      <div className="hidden min-h-0 flex-1 lg:flex">
        <ResizablePanelGroup>
          <ResizablePanel defaultSize="44" minSize="32">
            {chat}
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
              {(browser.state === "agent" || browser.state === "waiting") && (
                <StatusDot status={browser.state === "agent" ? "running" : "paused"} />
              )}
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="chat" className="min-h-0 flex-1">
          {chat}
        </TabsContent>
        <TabsContent value="browser" className="min-h-0 flex-1">
          {liveBrowser}
        </TabsContent>
      </Tabs>
    </>
  );
}

type ChatPanelProps = {
  title: string;
  status: ConversationStatus;
  userInControl: boolean;
  messages: Message[];
  actions: MessageActions;
  onSend: (text: string) => void;
  onStop: () => void;
};

function ChatPanel({ title, status, userInControl, messages, actions, onSend, onStop }: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length]);

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-5">
        <h1 className="min-w-0 flex-1 truncate text-sm font-medium">{title}</h1>
        {userInControl ? (
          <span className="flex items-center gap-2 rounded-full border border-white/10 px-2.5 py-1 text-xs font-medium text-brand">
            <Hand className="size-3" />
            You’re in control
          </span>
        ) : (
          <StatusBadge status={status} />
        )}
        {messages.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Conversation options">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Pencil />
                Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2 />
                Delete conversation
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyState onPick={onSend} />
        ) : (
          <div className="mx-auto max-w-2xl space-y-6 px-5 py-6">
            {messages.map((message) => (
              <MessageItem key={message.id} message={message} actions={actions} />
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto w-full max-w-2xl px-4 pb-4">
        <Composer running={status === "running" && !userInControl} onSend={onSend} onStop={onStop} />
      </div>
    </div>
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
