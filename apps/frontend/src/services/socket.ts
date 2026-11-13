import { io } from 'socket.io-client'
import type { ApiMessage } from './conversations'
export type ChatAck = { ok: boolean; message?: ApiMessage; error?: string }
/** The server authenticates WebSockets using the same HttpOnly cookie as REST. */
export function createChatSocket() {
  return io('/chat', { path: '/socket.io', withCredentials: true, autoConnect: false,
    transports: ['websocket', 'polling'] })
}
