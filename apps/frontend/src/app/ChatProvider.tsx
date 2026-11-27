import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { matchPath, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import {
  conversationsApi,
  type ApiConversation,
  type ApiMessage,
} from "../services/conversations";
import { createChatSocket } from "../services/socket";
import type { Socket } from "socket.io-client";
type ChatState = {
  chats: ApiConversation[];
  unread: number;
  online: boolean;
  socket: Socket | null;
  error: string;
  reload: () => Promise<void>;
  markRead: (conversationId: string, messageId: string) => Promise<void>;
};
const Context = createContext<ChatState | null>(null);
export function ChatProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const id = user?.id;
  const toast = useToast();
  const location = useLocation();
  const activeRoute = useRef<string | undefined>(undefined);
  activeRoute.current = matchPath(
    "/messages/:chatId",
    location.pathname
  )?.params.chatId;
  const [visible, setVisible] = useState(
    () => document.visibilityState === "visible"
  );
  useEffect(() => {
    const update = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  // Toast suppression is independent of REST unread counts: a delayed
  // response must not re-arm an alert while the user is outside the chat.
  const notified = useRef(new Set<string>());
  useEffect(() => {
    notified.current.clear();
  }, [id]);
  useEffect(() => {
    const conversationId = activeRoute.current;
    if (visible && conversationId) notified.current.delete(conversationId);
  }, [id, location.pathname, visible]);
  const [chats, setChats] = useState<ApiConversation[]>([]);
  const [online, setOnline] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [error, setError] = useState("");
  const sequence = useRef(0);
  const reload = useCallback(async () => {
    if (!id) return;
    const seq = ++sequence.current;
    try {
      const data = await conversationsApi.list();
      if (seq === sequence.current) {
        setChats(
          data
            .slice()
            .sort((a, b) =>
              (b.lastMessage?.createdAt ?? "").localeCompare(
                a.lastMessage?.createdAt ?? ""
              )
            )
        );
        setError("");
      }
    } catch (e) {
      if (seq === sequence.current)
        setError(
          e instanceof Error ? e.message : "Error al cargar conversaciones"
        );
    }
  }, [id]);
  useEffect(() => {
    if (!id) return;
    const connection = createChatSocket();
    setSocket(connection);
    const seen = new Set<string>();
    let firstConnect = true;
    connection.on("connect", () => {
      setOnline(true);
      if (firstConnect) firstConnect = false;
      else void reload();
    });
    connection.on("disconnect", () => setOnline(false));
    connection.on("connect_error", () => setOnline(false));
    connection.on("conversation:updated", () => void reload());
    connection.on("message:new", (m: ApiMessage) => {
      if (!m?.id || seen.has(m.id)) return;
      seen.add(m.id);
      if (seen.size > 500) seen.delete(seen.values().next().value!);
      const reading =
        activeRoute.current === m.conversationId &&
        document.visibilityState === "visible";
      if (reading) notified.current.delete(m.conversationId);
      if (
        m.senderId !== id &&
        !reading &&
        document.visibilityState === "visible" &&
        !notified.current.has(m.conversationId)
      ) {
        notified.current.add(m.conversationId);
        toast("Tienes mensajes nuevos en una conversación");
      }
      void reload();
    });
    const focus = () => void reload();
    window.addEventListener("focus", focus);
    void reload();
    connection.connect();
    return () => {
      sequence.current++;
      window.removeEventListener("focus", focus);
      connection.removeAllListeners();
      connection.disconnect();
    };
  }, [id, reload, toast]);
  useEffect(() => {
    if (location.pathname.startsWith("/messages")) void reload();
  }, [location.pathname, reload]);
  const markRead = useCallback(
    async (conversationId: string, messageId: string) => {
      await conversationsApi.read(conversationId, messageId);
      await reload();
    },
    [reload]
  );
  // The visible conversation is being read; do not flash its pending counter
  // while the persistent read request and the subsequent refresh are in flight.
  const displayedChats = visible
    ? chats.map((c) =>
        c.id === activeRoute.current ? { ...c, unreadCount: 0 } : c
      )
    : chats;
  return (
    <Context.Provider
      value={{
        chats: displayedChats,
        unread: displayedChats.reduce((n, c) => n + (c.unreadCount ?? 0), 0),
        online,
        socket,
        error,
        reload,
        markRead,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useChat() {
  const c = useContext(Context);
  if (!c) throw new Error("ChatProvider no disponible");
  return c;
}
