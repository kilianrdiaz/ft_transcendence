import { EmojiPicker } from "../components/chat/EmojiPicker";
import { useChat } from "../app/ChatProvider";
import { Icon } from "../components/ui/Icon";
import { features } from "../config/features";
import { AdvancedChatPanel } from "../components/chat/AdvancedChatPanel";
import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../app/AuthProvider";
import { useApp } from "../app/AppProvider";
import { Avatar } from "../components/ui/Avatar";
import { field, primary, pageTitle, surface } from "../components/ui/styles";
import { conversationsApi, type ApiMessage } from "../services/conversations";
import { chatDayKey, chatDayLabel, chatTime } from "../utils/dates";
import { type ChatAck } from "../services/socket";
const senderColors = [
  "text-violet-700 dark:text-violet-300",
  "text-blue-700 dark:text-blue-300",
  "text-emerald-700 dark:text-emerald-300",
  "text-rose-700 dark:text-rose-300",
  "text-amber-800 dark:text-amber-300",
];
function senderColor(id: string) {
  return senderColors[
    Array.from(id).reduce((sum, c) => sum + c.charCodeAt(0), 0) %
      senderColors.length
  ];
}
const merge = (old: ApiMessage[], incoming: ApiMessage) =>
  old.some((m) => m.id === incoming.id)
    ? old
    : [...old, incoming].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export function MessagesPage() {
  const { user, loading: authLoading } = useAuth();
  const { friends } = useApp();
  const { chatId } = useParams<{ chatId: string }>();
  const navigate = useNavigate();
  const {
    chats,
    online,
    socket,
    reload,
    markRead,
    error: chatError,
  } = useChat();
  const [today, setToday] = useState(() => chatDayKey(new Date()));
  useEffect(() => {
    const refresh = () => setToday(chatDayKey(new Date()));
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [typing, setTyping] = useState(false);
  const [readAt, setReadAt] = useState<string | null>(null);
  const typingTimer = useRef<number | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const socketRef = useRef(socket);
  socketRef.current = socket;
  const readRef = useRef("");
  const historyRef = useRef<HTMLDivElement>(null);
  const [loadedId, setLoadedId] = useState<string | undefined>();
  const currentConversationRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!user || !socket) return;
    const receive = (msg: ApiMessage) => {
      if (msg.conversationId === currentConversationRef.current)
        setMessages((old) => merge(old, msg));
    };
    socket.on("message:new", receive);
    const reconnect = () => {
      const current = currentConversationRef.current;
      if (current)
        void conversationsApi
          .messages(current)
          .then((data) => {
            if (currentConversationRef.current === current)
              setMessages((old) =>
                data.reduce(
                  merge,
                  old.filter((m) => m.conversationId === current),
                ),
              );
          })
          .catch(() => {});
    };
    socket.on("connect", reconnect);
    return () => {
      socket.off("message:new", receive);
      socket.off("connect", reconnect);
    };
  }, [user?.id, socket]);

  useEffect(() => {
    if (!user || !socket || !features.advancedChat) return;
    const handleTyping = (data: {
      conversationId: string;
      userId: string;
      typing: boolean;
    }) => {
      if (
        data.conversationId !== currentConversationRef.current ||
        data.userId === user.id
      )
        return;
      setTyping(data.typing);
      clearTimeout(typingTimer.current);
      if (data.typing)
        typingTimer.current = window.setTimeout(() => setTyping(false), 3000);
    };
    const handleRead = (data: {
      conversationId: string;
      userId: string;
      readAt: string;
    }) => {
      if (
        data.conversationId === currentConversationRef.current &&
        data.userId !== user.id
      )
        setReadAt(data.readAt);
    };
    socket.on("typing:update", handleTyping);
    socket.on("message:read", handleRead);
    return () => {
      clearTimeout(typingTimer.current);
      socket.off("typing:update", handleTyping);
      socket.off("message:read", handleRead);
    };
  }, [user?.id, socket]);

  const active = chats.find((c) => c.id === chatId);
  const activeId = active?.id;
  currentConversationRef.current = activeId;
  useEffect(() => {
    setMessages((old) => old.filter((m) => m.conversationId === activeId));
    setTyping(false);
    setReadAt(null);
    setLoadedId(undefined);
    readRef.current = "";
  }, [activeId]);
  useEffect(() => {
    if (
      !features.advancedChat ||
      !activeId ||
      !online ||
      document.visibilityState !== "visible"
    )
      return;
    const last = messages
      .filter((m) => m.conversationId === activeId && m.senderId !== user?.id)
      .at(-1);
    if (last)
      socketRef.current?.emit("message:read", {
        conversationId: activeId,
        messageId: last.id,
      });
  }, [messages, activeId, online, user?.id]);
  useEffect(() => {
    if (!user || !activeId) return;
    let cancelled = false;
    const socket = socketRef.current;
    const join = () => {
      socket?.emit(
        "conversation:join",
        { conversationId: activeId },
        (ack: ChatAck) => {
          if (!ack?.ok && !cancelled)
            setError(ack?.error ?? "No se pudo abrir el chat");
        },
      );
    };
    if (socket?.connected) join();
    socket?.on("connect", join);
    void conversationsApi
      .messages(activeId)
      .then((data) => {
        if (!cancelled) {
          setMessages((old) =>
            data.reduce(
              merge,
              old.filter((m) => m.conversationId === activeId),
            ),
          );
          setLoadedId(activeId);
        }
      })
      .catch((err) => {
        if (!cancelled)
          setError(
            err instanceof Error ? err.message : "Error en el historial",
          );
      });
    return () => {
      cancelled = true;
      socket?.off("connect", join);
      if (socket?.connected)
        socket.emit("conversation:leave", { conversationId: activeId });
    };
  }, [user?.id, activeId, socket]);

  useEffect(() => {
    if (!activeId || loadedId !== activeId) return;
    const latest = messages
      .filter((m) => m.conversationId === activeId && m.senderId !== user?.id)
      .at(-1);
    const read = () => {
      if (
        !latest ||
        document.visibilityState !== "visible" ||
        readRef.current === latest.id
      )
        return;
      readRef.current = latest.id;
      void markRead(activeId, latest.id).catch((e) => {
        readRef.current = "";
        setError(
          e instanceof Error ? e.message : "No se pudo marcar como leído",
        );
      });
    };
    read();
    const retry = window.setInterval(read, 3000);
    window.addEventListener("focus", read);
    document.addEventListener("visibilitychange", read);
    return () => {
      window.clearInterval(retry);
      window.removeEventListener("focus", read);
      document.removeEventListener("visibilitychange", read);
    };
  }, [messages, activeId, loadedId, user?.id, markRead]);
  useEffect(() => {
    const el = historyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user || !activeId || !draft.trim() || busy) return;
    const content = draft.trim();
    setBusy(true);
    setError("");
    try {
      const socket = socketRef.current;
      if (socket?.connected) {
        const ack = (await socket
          .timeout(7000)
          .emitWithAck("message:send", {
            conversationId: activeId,
            content,
          })) as ChatAck;
        if (!ack.ok) throw new Error(ack.error ?? "No se pudo enviar");
        if (ack.message) setMessages((old) => merge(old, ack.message!));
      } else {
        const msg = await conversationsApi.send(activeId, content);
        setMessages((old) => merge(old, msg));
      }
      setDraft("");
      void reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al enviar");
    } finally {
      setBusy(false);
    }
  }
  if (authLoading) return <p>Comprobando sesión…</p>;
  if (!user) return <p>Inicia sesión para ver tus mensajes.</p>;
  const visibleMessages = messages.filter((m) => m.conversationId === activeId);
  const peer = active?.participants.find((p) => p.userId !== user.id);
  function avatarFor(id?: string, apiUrl?: string | null) {
    return (
      apiUrl ?? friends.find((friend) => friend.id === id)?.avatarUrl ?? null
    );
  }
  return (
    <>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className={pageTitle}>Mensajes</h1>
        <span
          className={`text-xs font-semibold ${online ? "text-emerald-600" : "text-amber-600"}`}
        >
          {online ? "● En tiempo real" : "● Reconectando / REST"}
        </span>
      </header>
      {(error || chatError) && (
        <p
          role="alert"
          className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200"
        >
          {error || chatError}
        </p>
      )}
      {chats.length === 0 ? (
        <p className="rounded-xl bg-slate-100 p-5 dark:bg-slate-800">
          Todavía no tienes conversaciones. Entra en Amigos para iniciar una.
        </p>
      ) : (
        <div
          className={`${surface} grid min-w-0 min-h-[260px] h-[min(65dvh,650px)] md:h-[min(72dvh,650px)] overflow-hidden md:grid-cols-[minmax(0,240px)_minmax(0,1fr)]`}
        >
          <div
            className={`${activeId ? "hidden md:block" : "block"} min-w-0 overflow-y-auto border-r border-slate-200 dark:border-slate-700`}
          >
            {chats.map((c) => {
              const other = c.participants.find((p) => p.userId !== user.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    if (c.id === activeId) return;
                    setDraft("");
                    setMessages([]);
                    navigate(`/messages/${c.id}`);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 px-2 py-4 text-left sm:px-4 ${c.id === activeId ? "bg-violet-100 dark:bg-violet-900/40" : "hover:bg-slate-50 dark:hover:bg-slate-800"}`}
                >
                  <Avatar
                    name={c.title ?? other?.displayName ?? "Amigo"}
                    imageUrl={avatarFor(other?.userId, other?.avatarUrl)}
                  />
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-sm">
                      {c.title ?? other?.displayName}
                    </strong>
                    <small className="block truncate text-xs text-slate-500 dark:text-slate-400">
                      {c.lastMessage?.content ?? "Nueva conversación"}
                    </small>
                  </span>
                  {!!c.unreadCount && (
                    <span
                      aria-label={`${c.unreadCount} sin leer`}
                      className="rounded-full bg-violet-600 px-2 py-1 text-xs font-bold text-white"
                    >
                      {c.unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <section
            className={`${activeId ? "flex" : "hidden md:flex"} min-h-0 min-w-0 flex-col`}
          >
            <div className="flex items-center gap-3 border-b border-slate-200 p-3 dark:border-slate-700">
              <button
                type="button"
                className="md:hidden"
                aria-label="Volver a conversaciones"
                onClick={() => navigate("/messages")}
              >
                <Icon name="back" />
              </button>
              {active?.type !== "EVENT" && peer && (
                <Link
                  to={`/profile/${encodeURIComponent(peer.userId)}`}
                  aria-label={`Perfil de ${peer.displayName}`}
                >
                  <Avatar
                    name={peer.displayName}
                    imageUrl={avatarFor(peer.userId, peer.avatarUrl)}
                  />
                </Link>
              )}
              <div className="min-w-0">
                <h2 className="truncate font-bold">
                  {active?.title ?? peer?.displayName ?? "Selecciona un chat"}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    {active?.type === "EVENT"
                      ? "Evento"
                      : active
                        ? "1 a 1"
                        : ""}
                  </span>
                </h2>
                {active?.type !== "EVENT" && peer && (
                  <Link
                    to={`/profile/${encodeURIComponent(peer.userId)}`}
                    className="text-xs text-violet-600 underline dark:text-violet-300"
                  >
                    Ver perfil
                  </Link>
                )}
              </div>
              {features.advancedChat && active?.type !== "EVENT" && peer && (
                <AdvancedChatPanel
                  key={peer.userId}
                  peerId={peer.userId}
                  peerName={peer.displayName}
                />
              )}
            </div>
            <div
              ref={historyRef}
              className="flex min-h-0 flex-1 flex-col items-start gap-3 overflow-y-auto p-3"
              aria-live="polite"
            >
              {!activeId && (
                <p className="text-sm text-slate-500">
                  Selecciona una conversación para empezar.
                </p>
              )}
              {activeId && loadedId !== activeId && (
                <p role="status" className="text-sm text-slate-500">
                  Cargando historial…
                </p>
              )}
              {visibleMessages.map((m, index) => {
                const own = m.senderId === user.id;
                const participant = active?.participants.find(
                  (p) => p.userId === m.senderId,
                );
                const name = own
                  ? "Tú"
                  : (m.sender?.displayName ??
                    participant?.displayName ??
                    "Usuario anterior");
                const group = active?.type === "EVENT";
                const newDay =
                  index === 0 ||
                  chatDayKey(m.createdAt) !==
                    chatDayKey(visibleMessages[index - 1].createdAt);
                return (
                  <Fragment key={m.id}>
                    {newDay && (
                      <div
                        className="my-2 flex w-full items-center gap-3"
                        role="separator"
                        aria-label={chatDayLabel(
                          m.createdAt,
                          new Date(`${today}T12:00:00`),
                        )}
                      >
                        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                        <time
                          dateTime={chatDayKey(m.createdAt)}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {chatDayLabel(
                            m.createdAt,
                            new Date(`${today}T12:00:00`),
                          )}
                        </time>
                        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                      </div>
                    )}
                    <div
                      className={`flex min-w-0 max-w-[85%] items-end gap-2 ${own ? "self-end" : "self-start"}`}
                    >
                      {group && !own && (
                        <Avatar
                          name={name}
                          imageUrl={avatarFor(
                            m.senderId,
                            m.sender?.avatarUrl ?? participant?.avatarUrl,
                          )}
                        />
                      )}
                      <div
                        className={`min-w-0 max-w-[min(70vw,560px)] [overflow-wrap:anywhere] rounded-2xl px-4 py-3 text-sm ${own ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"}`}
                      >
                        {group && (
                          <p
                            className={`mb-1 text-xs font-bold ${own ? "text-white" : senderColor(m.senderId)}`}
                          >
                            {name}
                          </p>
                        )}
                        <p className="whitespace-pre-wrap">{m.content}</p>
                        <time
                          className={`mt-1 block text-right text-xs ${own ? "text-white" : "text-slate-600 dark:text-slate-300"}`}
                          dateTime={m.createdAt}
                        >
                          {chatTime(m.createdAt)}
                        </time>
                        {features.advancedChat &&
                          own &&
                          readAt &&
                          new Date(m.createdAt) <= new Date(readAt) && (
                            <small className="block text-white/90">Leído</small>
                          )}
                      </div>
                    </div>
                  </Fragment>
                );
              })}
            </div>
            {features.advancedChat && typing && (
              <p role="status" className="px-4 text-sm">
                Escribiendo…
              </p>
            )}
            <form
              onSubmit={submit}
              className="flex min-w-0 shrink-0 gap-2 border-t border-slate-200 p-3 dark:border-slate-700"
            >
              <EmojiPicker
                key={activeId}
                disabled={!activeId || busy}
                onSelect={(emoji) =>
                  setDraft((old) =>
                    old.length + emoji.length <= 2000 ? old + emoji : old,
                  )
                }
              />
              <input
                aria-label="Mensaje"
                value={draft}
                maxLength={2000}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (features.advancedChat && online && activeId)
                    socketRef.current?.emit("typing:update", {
                      conversationId: activeId,
                      typing: !!e.target.value.trim(),
                    });
                }}
                className={`${field} !w-0 min-w-0 flex-1`}
                placeholder="Escribe un mensaje…"
                disabled={!activeId}
              />
              <button
                type="submit"
                className={`${primary} shrink-0 !px-3`}
                disabled={!activeId || busy || !draft.trim()}
              >
                Enviar
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
