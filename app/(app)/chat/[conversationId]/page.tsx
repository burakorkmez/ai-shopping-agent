import { Suspense } from "react";
import { ChatSkeleton, ChatView } from "@/components/app/chat/chat-view";

export default function ConversationPage({ params }: PageProps<"/chat/[conversationId]">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <Conversation params={params} />
    </Suspense>
  );
}

async function Conversation({ params }: { params: PageProps<"/chat/[conversationId]">["params"] }) {
  const { conversationId } = await params;
  // `key` resets local chat state when switching conversations.
  return <ChatView key={conversationId} conversationId={conversationId} />;
}
