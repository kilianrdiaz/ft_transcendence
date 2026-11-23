import { http } from "./http";
export type ApiConversation = {
  id: string;
  type: "DIRECT" | "EVENT";
  eventId?: string | null;
  title?: string | null;
  unreadCount?: number;
  participants: {
    userId: string;
    displayName: string;
    avatarUrl?: string | null;
  }[];
  lastMessage?: ApiMessage | null;
};
export type ApiMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: { displayName: string; avatarUrl?: string | null };
  content: string;
  createdAt: string;
};
export type ChatContact = { id: string; displayName: string; email: string };
export const conversationsApi = {
  read: (conversationId: string, messageId: string) =>
    http<{ read: boolean }>(
      `/conversations/${encodeURIComponent(conversationId)}/read/${encodeURIComponent(messageId)}`,
      { method: "POST" },
    ),
  contacts: () => http<ChatContact[]>("/conversations/contacts"),
  list: () => http<ApiConversation[]>("/conversations"),
  openEvent: (eventId: string) =>
    http<ApiConversation>(
      `/conversations/event/${encodeURIComponent(eventId)}`,
      { method: "POST" },
    ),
  startDirect: (otherUserId: string) =>
    http<ApiConversation>("/conversations/direct", {
      method: "POST",
      body: JSON.stringify({ otherUserId }),
    }),
  messages: (conversationId: string) =>
    http<ApiMessage[]>(
      `/conversations/${encodeURIComponent(conversationId)}/messages`,
    ),
  send: (conversationId: string, content: string) =>
    http<ApiMessage>(
      `/conversations/${encodeURIComponent(conversationId)}/messages`,
      { method: "POST", body: JSON.stringify({ content }) },
    ),
};
