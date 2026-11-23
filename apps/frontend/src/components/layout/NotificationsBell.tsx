import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useRealtime } from "../../app/RealtimeProvider";
import { features } from "../../config/features";
import { Icon } from "../ui/Icon";
import { NotificationItem } from "../ui/NotificationItem";
import { useNotificationActions } from "../../hooks/useNotificationActions";
export function NotificationsBell() {
  const { notifications, unreadCount, error, reload, connected } =
    useRealtime();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const actions = useNotificationActions();
  const previousPath = useRef(location.pathname);
  useEffect(() => {
    if (previousPath.current !== location.pathname) {
      previousPath.current = location.pathname;
      setOpen(false);
    }
  }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
    };
    const outside = (e: MouseEvent) => {
      if (ref.current && !e.composedPath().includes(ref.current))
        setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("click", outside, true);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("click", outside, true);
    };
  }, [open]);
  useEffect(() => {
    if (open) void reload();
  }, [open, reload]);
  const items = notifications
    .filter((n) => filter === "all" || !n.readAt)
    .slice(0, 6);
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        className="header-icon relative"
        aria-expanded={open}
        aria-label={`Notificaciones: ${unreadCount} sin leer`}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="bell" />
        {unreadCount > 0 && (
          <span className="count-badge">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <section
          aria-label="Notificaciones"
          className="notification-popover max-h-[min(75dvh,580px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="space-y-3 border-b border-slate-200 p-4 dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold">Notificaciones</h2>
              <button
                disabled={actions.busy || !unreadCount}
                onClick={() => void actions.mark()}
                className="text-xs font-semibold text-violet-700 disabled:opacity-50 dark:text-violet-300"
              >
                Marcar todas como leídas
              </button>
            </div>
            <p
              className="text-xs text-slate-500 dark:text-slate-400"
              role="status"
            >
              {!features.notificationsApi
                ? "Notificaciones desactivadas"
                : connected
                  ? "En tiempo real"
                  : "Reconectando"}
            </p>
            <div className="flex gap-2">
              {["all", "unread"].map((v) => (
                <button
                  type="button"
                  key={v}
                  aria-pressed={filter === v}
                  className={`rounded-lg px-3 py-2 text-sm ${filter === v ? "bg-violet-100 font-semibold text-violet-800 dark:bg-violet-900 dark:text-violet-200" : ""}`}
                  onClick={() => setFilter(v)}
                >
                  {v === "all" ? "Todas" : `Sin leer (${unreadCount})`}
                </button>
              ))}
            </div>
          </div>
          {(error || actions.error) && (
            <p role="alert" className="p-3 text-sm text-rose-600">
              {actions.error || error}
            </p>
          )}
          {items.length ? (
            <ul>
              {items.map((n) => (
                <NotificationItem
                  key={n.id}
                  item={n}
                  busy={actions.busy}
                  onOpen={() => {
                    void actions.mark(n, true);
                  }}
                  onRead={() => void actions.mark(n)}
                />
              ))}
            </ul>
          ) : (
            <p className="p-4 text-sm text-slate-500">
              No hay avisos recientes con este filtro.
            </p>
          )}
          <Link
            onClick={() => setOpen(false)}
            to="/notifications"
            className="flex items-center justify-center gap-2 border-t border-slate-200 p-4 text-sm font-semibold text-violet-700 dark:border-slate-700 dark:text-violet-300"
          >
            Ver todas las notificaciones <Icon name="arrow" />
          </Link>
        </section>
      )}
    </div>
  );
}
