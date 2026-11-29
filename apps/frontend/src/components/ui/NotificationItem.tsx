import type { ApiNotification } from "../../services/notifications";
import { Icon, type IconName } from "./Icon";
const labels: Record<string, string> = {
  FRIEND_REQUEST: "Nueva solicitud de amistad",
  FRIEND_ACCEPTED: "Solicitud aceptada",
  EVENT_INVITATION: "Invitación a un evento",
  EVENT_UPDATED: "Evento actualizado",
  EVENT_DELETED: "Evento eliminado",
  EVENT_REMOVED: "Has sido retirado de un evento",
  EVENT_JOINED: "Nuevo asistente",
  GROUP_ADDED: "Te han añadido a un grupo",
  GROUP_REMOVED: "Te han quitado de un grupo",
  GROUP_DELETED: "Grupo eliminado",
  GROUP_EVENT_CREATED: "Nuevo evento en tu grupo",
  GROUP_UPDATED: "Grupo actualizado",
};

export function NotificationItem({
  item,
  onOpen,
  onRead,
  busy,
}: {
  item: ApiNotification;
  onOpen: () => void;
  onRead: () => void;
  busy: boolean;
}) {
  const from = item.data?.from;
  const name =
    typeof from === "string"
      ? from
      : from && typeof from === "object" && "displayName" in from
        ? String(from.displayName)
        : "";
  const title =
    typeof item.data?.eventTitle === "string"
      ? item.data.eventTitle
      : typeof item.data?.groupName === "string"
        ? item.data.groupName
        : "";
  const icon: IconName =
    item.type.startsWith("FRIEND") || item.type.startsWith("GROUP")
      ? "users"
      : item.type === "EVENT_UPDATED"
        ? "clock"
        : "calendar";
  const label =
    item.type === "GROUP_ROLE_CHANGED"
      ? item.data?.role === "ADMIN"
        ? "Ahora eres admin"
        : "Ya no eres admin"
      : (labels[item.type] ?? "Notificación");

  return (
    <li
      className={`flex min-w-0 items-start gap-2 border-b border-slate-100 p-3 last:border-0 dark:border-slate-800 ${
        item.readAt
          ? "bg-white dark:bg-slate-900"
          : "bg-violet-50 dark:bg-violet-950/50"
      }`}
    >
      <button
        type="button"
        disabled={busy}
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-start gap-3 text-left"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-200">
          <Icon name={icon} />
        </span>
        <span className="min-w-0 flex-1 break-words">
          <span
            className={`block text-sm ${
              item.readAt ? "font-medium" : "font-bold"
            }`}
          >
            {label}
          </span>
          {(name || title) && (
            <span className="block text-sm text-slate-600 dark:text-slate-300">
              {[name, title].filter(Boolean).join(" · ")}
            </span>
          )}
          <time
            dateTime={item.createdAt}
            className="block text-xs text-slate-500 dark:text-slate-400"
          >
            {new Date(item.createdAt).toLocaleString("es-ES", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </time>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {item.readAt ? "Leída" : "Sin leer"}
          </span>
        </span>
      </button>
      {!item.readAt ? (
        <button
          disabled={busy}
          type="button"
          title="Marcar como leída"
          aria-label="Marcar como leída"
          onClick={onRead}
          className="grid size-10 shrink-0 place-items-center rounded-lg text-violet-700 hover:bg-violet-100 dark:text-violet-300"
        >
          <span className="size-2.5 rounded-full bg-violet-600" />
          <span className="sr-only">Marcar como leída</span>
        </button>
      ) : (
        <span className="p-2 text-slate-400">
          <Icon name="check" />
        </span>
      )}
    </li>
  );
}
