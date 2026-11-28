import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ConversationNotFound() {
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
