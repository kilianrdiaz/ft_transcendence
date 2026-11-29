import { useRealtime } from "../app/RealtimeProvider";
import { useToast } from "../app/ToastProvider";
import { Presence } from "../components/ui/Presence";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../app/AuthProvider";
import { useApp } from "../app/AppProvider";
import { Avatar } from "../components/ui/Avatar";
import { EventCard } from "../components/events/EventCard";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeading } from "../components/ui/PageHeading";
import { primary, secondary, surface } from "../components/ui/styles";
import { usersApi, type PublicProfile } from "../services/users";
import { friendsApi, type FriendRequest } from "../services/friends";
import { fromApiEvent } from "../services/events";
import { useConfirm } from "../app/ConfirmProvider";
import type { EventItem } from "../types";

export function PublicProfilePage() {
  const ask = useConfirm();
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { version } = useRealtime();
  const { user } = useAuth();
  const { reloadFriends, openEvent, reloadEvents } = useApp();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [plans, setPlans] = useState<EventItem[]>([]);
  const [pending, setPending] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!id) return;
    const [p, events, requests] = await Promise.all([
      usersApi.profile(id),
      usersApi.events(id),
      friendsApi.requests(),
    ]);
    setProfile(p);
    setPlans(events.map(fromApiEvent));
    setPending(requests);
  }, [id]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    if (!id) {
      setLoading(false);
      return;
    }
    Promise.all([
      usersApi.profile(id),
      usersApi.events(id),
      friendsApi.requests(),
    ])
      .then(([p, events, requests]) => {
        if (live) {
          setProfile(p);
          setPlans(events.map(fromApiEvent));
          setPending(requests);
        }
      })
      .catch((err) => {
        if (live)
          setError(
            err instanceof Error ? err.message : "No se pudo cargar el perfil",
          );
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [id, version]);

  if (user?.id === id)
    return (
      <div className={`${surface} p-7`}>
        <p>Es tu perfil.</p>
        <Link className="text-violet-600 underline" to="/profile">
          Editar mi perfil
        </Link>
      </div>
    );

  async function perform(action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
      toast("Amistad actualizada");
      await refresh();
      await reloadFriends();
      await reloadEvents();
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "No se pudo completar la acción",
        true,
      );
      setError(
        e instanceof Error ? e.message : "No se pudo completar la acción",
      );
    } finally {
      setBusy(false);
    }
  }

  const activeRequest = pending.find(
    (r) =>
      (r.requesterId === user?.id && r.addresseeId === id) ||
      (r.requesterId === id && r.addresseeId === user?.id),
  );

  const sent = profile?.requestDirection === "OUTGOING";

  return (
    <>
      <PageHeading
        title="Perfil"
        description="Conoce a esta persona y sus planes compartidos."
      />
      {loading ? (
        <p role="status">Cargando perfil…</p>
      ) : error && !profile ? (
        <p role="alert" className="text-rose-600">
          {error}
        </p>
      ) : (
        profile && (
          <>
            <section
              className={`${surface} flex flex-wrap items-center gap-5 p-6`}
            >
              <Avatar
                name={profile.displayName}
                imageUrl={profile.avatarUrl}
                size="large"
              />
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-extrabold">
                  {profile.displayName}
                </h1>
                <p className="text-sm text-slate-500">@{profile.username}</p>
                <Presence userId={profile.id} online={profile.online} />
                <p className="mt-3 whitespace-pre-line text-sm">
                  {profile.bio || "Todavía no ha escrito una biografía."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.friendshipStatus === "ACCEPTED" ? (
                  <button
                    type="button"
                    className={secondary}
                    disabled={busy}
                    onClick={async () => {
                      if (
                        id &&
                        (await ask({
                          title: `¿Eliminar a ${profile.displayName} de tus amigos?`,
                          confirmLabel: "Eliminar",
                          danger: true,
                        }))
                      )
                        void perform(() => friendsApi.remove(id));
                    }}
                  >
                    Eliminar amigo
                  </button>
                ) : profile.friendshipStatus === "PENDING" ? (
                  sent ? (
                    <button
                      type="button"
                      disabled={busy || !activeRequest}
                      className={secondary}
                      onClick={() => {
                        if (activeRequest)
                          void perform(() =>
                            friendsApi.cancelRequest(activeRequest.id),
                          );
                      }}
                    >
                      Solicitud enviada · Cancelar
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || !activeRequest}
                      className={primary}
                      onClick={() => {
                        if (activeRequest)
                          void perform(() =>
                            friendsApi.respond(activeRequest.id, "ACCEPTED"),
                          );
                      }}
                    >
                      Aceptar solicitud
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    className={primary}
                    onClick={() =>
                      id && void perform(() => friendsApi.request(id))
                    }
                  >
                    Añadir amigo
                  </button>
                )}
                <button
                  type="button"
                  className={secondary}
                  onClick={() => navigate("/friends")}
                >
                  Volver a Amigos
                </button>
              </div>
            </section>
            {error && (
              <p role="alert" className="text-sm text-rose-600">
                {error}
              </p>
            )}
            <h2 className="mt-8 text-xl font-bold">Planes que comparte</h2>
            <p className="mb-4 text-sm text-slate-500">
              Solo aparecen los eventos que tienes permiso para ver. No se
              muestran automáticamente todos sus planes.
            </p>
            {plans.length ? (
              <div className="event-grid gap-4">
                {plans.map((plan) => (
                  <EventCard
                    key={plan.id}
                    event={plan}
                    onClick={() => {
                      void reloadEvents().then(() => openEvent(plan.id));
                    }}
                  />
                ))}
              </div>
            ) : (
              <EmptyState message="No hay planes visibles para ti." />
            )}
          </>
        )
      )}
    </>
  );
}
