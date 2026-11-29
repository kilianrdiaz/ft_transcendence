import { io } from "socket.io-client";
import type { ApiMessage } from "./conversations";
export type ChatAck = { ok: boolean; message?: ApiMessage; error?: string };

export function createChatSocket() {
  return io("/chat", {
    path: "/socket.io",
    withCredentials: true,
    autoConnect: false,
    transports: ["websocket", "polling"],
  });
}
