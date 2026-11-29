import { useRealtime } from "../app/RealtimeProvider";
import { useToast } from "../app/ToastProvider";
import { Presence } from "../components/ui/Presence";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../app/AuthProvider";
import { useApp } from "../app/AppProvider";
import { Avatar } from "../components/ui/Avatar";
import { PageHeading } from "../components/ui/PageHeading";
import {
  field,
  primary,
  secondary,
  muted,
  surface,
} from "../components/ui/styles";
import {
  friendsApi,
  type ApiFriend,
  type FriendRequest,
  type SearchUser,
} from "../services/friends";
import { conversationsApi } from "../services/conversations";
import { useConfirm } from "../app/ConfirmProvider";

export function FriendsPage() {
  const ask = useConfirm();
  const toast = useToast();
  const { version } = useRealtime();
  const { user } = useAuth();
  const { reloadFriends } = useApp();
  const navigate = useNavigate();
  const [friends, setFriends] = useState<ApiFriend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchUser[]>([]);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [searched, setSearched] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const refresh = useCallback(async () => {
    const [list, inbox] = await Promise.all([
      friendsApi.list(),
      friendsApi.requests(),
    ]);
    setFriends(list);
    setRequests(inbox);
  }, []);

  useEffect(() => {
    let live = true;
    refresh().catch((e) => {
      if (live) setError(e.message);
    });
    return () => {
      live = false;
    };
  }, [refresh, version]);
  async function search(e: FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setError("");
    setSearching(true);
    try {
      setResults(await friendsApi.search(query.trim()));
      setSearched(query.trim());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error en la búsqueda");
    } finally {
      setSearching(false);
    }
  }

  async function update(action: string, work: () => Promise<unknown>) {
    setBusy(action);
    setError("");
    setInfo("");
    try {
      await work();
      toast("Amistad actualizada");
      setInfo("Cambios guardados correctamente.");
      await refresh();
      await reloadFriends();
      if (query.trim().length >= 2)
        setResults(await friendsApi.search(query.trim()));
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "No se pudo completar la acción",
        true,
      );
      setError(
        e instanceof Error ? e.message : "No se pudo completar la acción",
      );
    } finally {
      setBusy(null);
    }
  }

  async function open(id: string) {
    setBusy(`chat-${id}`);
    setError("");
    try {
      const chat = await conversationsApi.startDirect(id);
      navigate(`/messages/${chat.id}`);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo abrir la conversación",
      );
    } finally {
      setBusy(null);
    }
  }

  const received = requests.filter((r) => r.addresseeId === user?.id);
  const sent = requests.filter((r) => r.requesterId === user?.id);
  const friendLink = (id: string) => `/profile/${encodeURIComponent(id)}`;

  return (
    <>
      <PageHeading
        title="Amigos"
        description="Encuentra personas, envía solicitudes y chatea en privado."
      />
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
        >
          {error}
        </p>
      )}
      {info && (
        <p role="status" className="text-sm text-emerald-600">
          {info}
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className={`${surface} p-5 sm:p-7`}>
          <h2 className="mb-3 text-xl font-bold">Buscar amigos</h2>
          <form onSubmit={search} className="flex gap-2">
            <input
              className={field}
              value={query}
              minLength={2}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearched("");
              }}
              placeholder="Nombre o usuario…"
              aria-label="Buscar usuarios"
            />
            <button
              className={primary}
              disabled={searching || query.trim().length < 2}
            >
              {searching ? "Buscando…" : "Buscar"}
            </button>
          </form>
          <div className="mt-4 space-y-1">
            {results.length === 0 ? (
              <p className={muted}>
                {searched
                  ? `No se han encontrado usuarios para "${searched}".`
                  : "Escribe al menos dos caracteres para buscar usuarios registrados."}
              </p>
            ) : (
              results.map((result) => (
                <div
                  key={result.id}
                  className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 dark:border-slate-700"
                >
                  <Link
                    to={friendLink(result.id)}
                    aria-label={`Ver perfil de ${result.displayName}`}
                  >
                    <Avatar
                      name={result.displayName}
                      imageUrl={result.avatarUrl}
                    />
                  </Link>
                  <div className="min-w-[100px] flex-1">
                    <Link
                      to={friendLink(result.id)}
                      className="block truncate text-sm font-bold hover:underline"
                    >
                      {result.displayName}
                    </Link>
                    <small className="text-slate-500">@{result.username}</small>
                  </div>
                  {result.friendshipStatus === "ACCEPTED" ? (
                    <span className="text-xs text-emerald-600">✓ Amigos</span>
                  ) : result.friendshipStatus === "PENDING" ? (
                    <span className="text-xs text-amber-600">
                      {result.requestDirection === "OUTGOING"
                        ? "Enviada"
                        : "Pendiente de responder"}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy !== null}
                      className={primary}
                      onClick={() =>
                        void update(`send-${result.id}`, () =>
                          friendsApi.request(result.id),
                        )
                      }
                    >
                      Añadir
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
        <section className={`${surface} p-5 sm:p-7`}>
          <h2 className="mb-3 text-xl font-bold">
            Solicitudes recibidas ({received.length})
          </h2>
          {received.length === 0 ? (
            <p className={muted}>No tienes solicitudes pendientes.</p>
          ) : (
            received.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 dark:border-slate-700"
              >
                <Link to={friendLink(r.requester.id)}>
                  <Avatar
                    name={r.requester.displayName}
                    imageUrl={r.requester.avatarUrl}
                  />
                </Link>
                <Link
                  to={friendLink(r.requester.id)}
                  className="min-w-[100px] flex-1 truncate text-sm font-bold hover:underline"
                >
                  {r.requester.displayName}
                </Link>
                <button
                  type="button"
                  disabled={busy !== null}
                  className={primary}
                  onClick={() =>
                    void update(`accept-${r.id}`, () =>
                      friendsApi.respond(r.id, "ACCEPTED"),
                    )
                  }
                >
                  Aceptar
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  className={secondary}
                  onClick={() =>
                    void update(`decline-${r.id}`, () =>
                      friendsApi.respond(r.id, "DECLINED"),
                    )
                  }
                >
                  Rechazar
                </button>
              </div>
            ))
          )}
          {sent.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 font-bold">
                Solicitudes enviadas ({sent.length})
              </h3>
              {sent.map((r) => (
                <div
                  key={r.id}
                  className="flex justify-between gap-2 py-1 text-sm"
                >
                  <Link
                    to={friendLink(r.addressee.id)}
                    className="text-violet-600 hover:underline dark:text-violet-300"
                  >
                    {r.addressee.displayName}
                  </Link>
                  <button
                    className="text-rose-600 underline"
                    disabled={busy !== null}
                    onClick={() =>
                      void update(`cancel-${r.id}`, () =>
                        friendsApi.cancelRequest(r.id),
                      )
                    }
                  >
                    Cancelar
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <section className={`${surface} p-5 sm:p-7`}>
        <h2 className="mb-4 text-xl font-bold">
          Mis amigos ({friends.length})
        </h2>
        {friends.length === 0 ? (
          <p className={muted}>Todavía no tienes amistades aceptadas.</p>
        ) : (
          <div className="grid gap-2 xl:grid-cols-2">
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-700"
              >
                <Link to={friendLink(friend.id)}>
                  <Avatar
                    name={friend.displayName}
                    imageUrl={friend.avatarUrl}
                  />
                </Link>
                <div className="min-w-[100px] flex-1">
                  <Link
                    to={friendLink(friend.id)}
                    className="block truncate text-sm font-bold hover:underline"
                  >
                    {friend.displayName}
                  </Link>
                  <small className="text-slate-500">@{friend.username}</small>
                  <Presence userId={friend.id} online={friend.online} />
                </div>
                <button
                  type="button"
                  disabled={busy !== null}
                  className={secondary}
                  onClick={() => void open(friend.id)}
                >
                  Mensaje
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  className="rounded-xl border border-rose-300 px-3 py-2 text-xs text-rose-700 dark:text-rose-300"
                  onClick={async () => {
                    if (
                      await ask({
                        title: `¿Eliminar a ${friend.displayName} de tus amigos?`,
                        confirmLabel: "Eliminar",
                        danger: true,
                      })
                    )
                      void update(`remove-${friend.id}`, () =>
                        friendsApi.remove(friend.id),
                      );
                  }}
                >
                  Eliminar
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
