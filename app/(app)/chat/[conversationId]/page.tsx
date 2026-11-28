import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ChatView } from "@/components/app/chat/chat-view";
import { getConversation } from "@/lib/fake-data";

export default function ConversationPage({ params }: PageProps<"/chat/[conversationId]">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <Conversation params={params} />
    </Suspense>
  );
}

async function Conversation({ params }: { params: PageProps<"/chat/[conversationId]">["params"] }) {
  const { conversationId } = await params;
  const conversation = getConversation(conversationId);
  if (!conversation) notFound();
  // `key` resets local chat state when switching conversations.
  return <ChatView key={conversation.id} conversation={conversation} />;
}

function ChatSkeleton() {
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
