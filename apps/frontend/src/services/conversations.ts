import { http } from './http'
export type ApiConversation = { id: string; type: 'DIRECT'; participants: { userId: string; displayName: string; avatarUrl?: string | null }[]; lastMessage?: ApiMessage | null }
export type ApiMessage = { id: string; conversationId: string; senderId: string; content: string; createdAt: string }
export type ChatContact = { id: string; displayName: string; email: string }
export const conversationsApi = {
  contacts: () => http<ChatContact[]>('/conversations/contacts'),
  list: () => http<ApiConversation[]>('/conversations'),
  startDirect: (otherUserId: string) => http<ApiConversation>('/conversations/direct', { method: 'POST', body: JSON.stringify({ otherUserId }) }),
  messages: (conversationId: string) => http<ApiMessage[]>(`/conversations/${encodeURIComponent(conversationId)}/messages`),
  send: (conversationId: string, content: string) => http<ApiMessage>(`/conversations/${encodeURIComponent(conversationId)}/messages`, { method: 'POST', body: JSON.stringify({ content }) }),
}
