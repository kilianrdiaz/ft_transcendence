import { useEffect, useState } from "react";
import { useRealtime } from "../app/RealtimeProvider";
import {
  notificationsApi,
  type ApiNotification,
} from "../services/notifications";
import { NotificationItem } from "../components/ui/NotificationItem";
import { useNotificationActions } from "../hooks/useNotificationActions";
import { secondary, surface } from "../components/ui/styles";
import { PageHeading } from "../components/ui/PageHeading";
import { features } from "../config/features";
export function NotificationsPage() {
  const { version, unreadCount } = useRealtime();
  const [filter, setFilter] = useState("all");
  const [kind, setKind] = useState("all");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [items, setItems] = useState<ApiNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const actions = useNotificationActions(() => setRevision((n) => n + 1));
  useEffect(() => {
    if (!features.notificationsApi) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    notificationsApi
      .page(page, filter, kind, controller.signal)
      .then((rows) => {
        if (!controller.signal.aborted) setItems(rows);
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : "Error al cargar avisos");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [page, filter, kind, revision, version]);
  return (
    <>
      <PageHeading
        title="Notificaciones"
        description={`${unreadCount} sin leer · Historial de tu actividad en Planly`}
      />
      <section className={`${surface} min-w-0 overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-700">
          <div className="flex flex-wrap gap-2">
            {["all", "unread", "read"].map((v, i) => (
              <button
                key={v}
                aria-pressed={filter === v}
                className={`rounded-lg px-3 py-2 text-sm ${filter === v ? "bg-violet-600 text-white" : "bg-slate-100 dark:bg-slate-800"}`}
                onClick={() => {
                  setFilter(v);
                  setPage(1);
                }}
              >
                {["Todas", "Sin leer", "Leídas"][i]}
              </button>
            ))}
          </div>
          <label className="text-sm">
            Tipo{" "}
            <select
              value={kind}
              onChange={(e) => {
                setKind(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-900"
            >
              <option value="all">Todos</option>
              <option value="friends">Amistades</option>
              <option value="events">Eventos</option>
              <option value="groups">Grupos</option>
            </select>
          </label>
          <button
            className={secondary}
            disabled={actions.busy || !unreadCount}
            onClick={() => void actions.mark()}
          >
            Marcar todas como leídas
          </button>
        </div>
        {(error || actions.error) && (
          <p role="alert" className="p-4 text-rose-600">
            {error || actions.error}
          </p>
        )}
        {loading ? (
          <p role="status" className="p-5">
            Cargando…
          </p>
        ) : items.length ? (
          <ul>
            {items.map((n) => (
              <NotificationItem
                key={n.id}
                item={n}
                busy={actions.busy}
                onOpen={() => void actions.mark(n, true)}
                onRead={() => void actions.mark(n)}
              />
            ))}
          </ul>
        ) : (
          <p className="p-5 text-slate-500">
            {features.notificationsApi
              ? "No hay notificaciones en esta página."
              : "Notificaciones desactivadas."}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 p-4 dark:border-slate-700">
          <button
            className={secondary}
            disabled={page === 1 || loading}
            onClick={() => setPage((p) => p - 1)}
          >
            Anterior
          </button>
          <span className="text-sm">Página {page}</span>
          <button
            className={secondary}
            disabled={items.length < 50 || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </button>
        </div>
      </section>
    </>
  );
}
