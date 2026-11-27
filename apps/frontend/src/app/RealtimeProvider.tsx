import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthProvider";
import { useApp } from "./AppProvider";
import {
  notificationsApi,
  type ApiNotification,
} from "../services/notifications";

type State = {
  connected: boolean;
  presence: Record<string, boolean>;
  notifications: ApiNotification[];
  unreadCount: number;
  version: number;
  error: string;
  reload: () => Promise<void>;
};
const Context = createContext<State | null>(null);

/** One socket for each authenticated session, independent of the open page or bell. */
export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { reloadFriends, reloadEvents } = useApp();
  const [connected, setConnected] = useState(false);
  const [presence, setPresence] = useState<Record<string, boolean>>({});
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const request = useRef<AbortController | null>(null);
  const id = user?.id;

  const reload = useCallback(async () => {
    if (!id) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError("");
    try {
      const [items, summary] = await Promise.all([
        notificationsApi.list(controller.signal),
        notificationsApi.unreadCount(controller.signal),
      ]);
      if (!controller.signal.aborted) {
        setNotifications(items);
        setUnreadCount(summary.count);
        setVersion((v) => v + 1);
      }
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof Error ? e.message : "No se pudieron cargar los avisos"
        );
    }
  }, [id]);

  useEffect(() => {
    setPresence({});
    setConnected(false);
    setNotifications([]);
    setUnreadCount(0);
    if (!id) return;
    const socket = io("/notifications", {
      path: "/socket.io",
      withCredentials: true,
      autoConnect: false,
    });
    function sync() {
      setVersion((v) => v + 1);
      void reload();
      void reloadFriends();
      void reloadEvents();
    }
    // The first connection happens right after the initial load: only resync after a reconnection
    let firstConnect = true;
    socket.on("connect", () => {
      setConnected(true);
      setPresence({});
      if (firstConnect) firstConnect = false;
      else sync();
    });
    socket.on("disconnect", () => {
      setConnected(false);
      setPresence({});
    });
    socket.on("connect_error", () => setConnected(false));
    socket.on(
      "presence:update",
      (data: { userId: string; online: boolean }) => {
        if (
          typeof data?.userId === "string" &&
          typeof data.online === "boolean"
        )
          setPresence((old) => ({ ...old, [data.userId]: data.online }));
      }
    );
    socket.on("notification:new", sync);
    const onFocus = () => {
      void reload();
    };
    window.addEventListener("focus", onFocus);
    window.addEventListener("planly:mutation", onFocus);
    void reload();
    socket.connect();
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("planly:mutation", onFocus);
      socket.removeAllListeners();
      socket.disconnect();
      request.current?.abort();
    };
  }, [id, reload, reloadFriends, reloadEvents]);
  return (
    <Context.Provider
      value={{
        connected,
        presence,
        notifications,
        unreadCount,
        version,
        error,
        reload,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useRealtime() {
  const context = useContext(Context);
  if (!context) throw new Error("RealtimeProvider no disponible");
  return context;
}
