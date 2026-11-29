import { CategoryIllustration } from "./CategoryIllustration";
import { Icon } from "../ui/Icon";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import { conversationsApi } from "../../services/conversations";
import { useChat } from "../../app/ChatProvider";
import { useToast } from "../../app/ToastProvider";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../../app/AppProvider";
import { eventDateLabel } from "../../utils/dates";
import { findOverlaps } from "../../utils/overlaps";
import { primary, secondary, muted, pageTitle, surface } from "../ui/styles";
import { readableTextColor } from "../../utils/eventColors";
import { Avatar } from "../ui/Avatar";
import { useConfirm } from "../../app/ConfirmProvider";

function Detail() {
  const ask = useConfirm();
  const {
    selectedEvent: event,
    closeEvent,
    toggleAttendance,
    declineInvitation,
    openEdit,
    openDuplicate,
    deleteEvent,
    friends,
    inviteFriends,
    removeParticipant,
    events,
  } = useApp();
  const navigate = useNavigate();
  const toast = useToast();
  const { reload: reloadChats } = useChat();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useDialogFocus(!!event, () => {
    if (!busy) closeEvent();
  });
  if (!event) return null;
  const available = friends.filter(
    (f) => !event.participants.some((p) => p.userId === f.id),
  );
  const conflicts =
    !event.owned && !event.attending
      ? findOverlaps(event, events, event.id)
      : [];
  const color = /^#[0-9a-f]{6}$/i.test(event.color) ? event.color : "#7c3aed";
  async function perform(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Error al procesar la solicitud",
      );
    } finally {
      setBusy(false);
    }
  }
  function goToProfile(userId: string) {
    closeEvent();
    navigate(`/profile/${encodeURIComponent(userId)}`);
  }
  return (
    <section
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-details-title"
      className={`${surface} relative max-h-[92dvh] w-full max-w-xl overflow-y-auto`}
    >
      <button
        type="button"
        aria-label="Cerrar"
        className="absolute right-4 top-4 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-white text-slate-900 shadow"
        onClick={closeEvent}
      >
        <Icon name="close" />
      </button>
      {(event.imageUrl || event.illustrationIndex !== -1) && (
        <div
          className="relative h-48 w-full overflow-hidden"
          style={{ backgroundColor: color, color: readableTextColor(color) }}
        >
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt="Foto del evento"
              className="absolute inset-0 block h-full w-full object-cover"
            />
          ) : (
            <CategoryIllustration
              category={event.category}
              title={event.title}
              index={event.illustrationIndex}
            />
          )}
        </div>
      )}
      <div className="space-y-4 break-words p-4 sm:p-6">
        <span
          className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1 text-xs font-semibold"
          style={{ backgroundColor: color, color: readableTextColor(color) }}
        >
          {event.category}
        </span>
        <h2
          id="event-details-title"
          className={`${pageTitle} [overflow-wrap:anywhere]`}
        >
          {event.title}
        </h2>
        <p className={`${muted} flex items-center gap-2`}>
          <Icon name="calendar" className="shrink-0" width="16" height="16" />
          <span>{eventDateLabel(event, true)}</span>
        </p>
        <p className={`${muted} flex items-center gap-2`}>
          <Icon name="pin" width="16" height="16" />{" "}
          {event.location || "Por confirmar"}
        </p>
        <p className="whitespace-pre-line">{event.description}</p>
        <p className={`${muted} [overflow-wrap:anywhere]`}>
          Organizado por{" "}
          {event.owned && !event.group ? (
            <strong>ti</strong>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (event.group) {
                  closeEvent();
                  navigate("/groups");
                } else goToProfile(event.ownerId);
              }}
              className="font-semibold text-violet-600 underline dark:text-violet-300"
            >
              {event.group?.name ?? event.ownerName}
            </button>
          )}{" "}
          ·{" "}
          {event.visibility === "PUBLIC"
            ? "Público"
            : event.visibility === "SHARED"
              ? "Amigos"
              : event.visibility === "PRIVATE"
                ? "Invitados"
                : event.visibility === "GROUP"
                  ? "Miembros del grupo"
                  : "Personal"}
        </p>
        {event.participants.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-bold">
              {event.group ? "Asistentes" : "Invitados y asistentes"}
            </h3>
            <ul className="space-y-2">
              {event.participants.map((p) => (
                <li
                  key={p.userId}
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 p-2 dark:border-slate-700"
                >
                  <Link
                    to={`/profile/${encodeURIComponent(p.userId)}`}
                    onClick={closeEvent}
                  >
                    <Avatar
                      name={p.user.displayName}
                      imageUrl={p.user.avatarUrl}
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => goToProfile(p.userId)}
                      className="block truncate text-sm font-semibold hover:underline"
                    >
                      {p.user.displayName}
                    </button>
                    <span className="text-xs text-slate-500">
                      {p.status === "ACCEPTED"
                        ? "Asistirá"
                        : p.status === "INVITED"
                          ? "Invitación pendiente"
                          : "Rechazó"}
                    </span>
                  </div>
                  {event.owned && !event.group && (
                    <button
                      type="button"
                      disabled={busy}
                      className="rounded-lg border border-rose-300 px-2 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
                      onClick={async () => {
                        if (
                          await ask({
                            title: `¿Quitar a ${p.user.displayName} del evento?`,
                            confirmLabel: "Quitar",
                            danger: true,
                          })
                        )
                          void perform(() =>
                            removeParticipant(event.id, p.userId),
                          );
                      }}
                    >
                      Quitar
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {event.owned &&
          !event.group &&
          event.visibility !== "PERSONAL" &&
          available.length > 0 && (
            <div className="space-y-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/50">
              <h3 className="text-sm font-bold">Invitar amigos</h3>
              <ul className="space-y-2">
                {available.map((friend) => (
                  <li
                    key={friend.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar
                        name={friend.displayName}
                        imageUrl={friend.avatarUrl}
                      />
                      <span className="truncate text-sm font-medium">
                        {friend.displayName}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      className={`${primary} shrink-0 disabled:cursor-not-allowed disabled:opacity-50`}
                      aria-label={`Invitar a ${friend.displayName}`}
                      onClick={() =>
                        void perform(() => inviteFriends(event.id, [friend.id]))
                      }
                    >
                      {busy ? "Enviando…" : "Invitar"}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        {conflicts.length > 0 && (
          <div
            role="status"
            className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <strong>
              ⚠ Tienes {conflicts.length} plan(es) a la misma hora
            </strong>
            <p>{conflicts.map((c) => c.title).join(" · ")}</p>
            <p>Puedes apuntarte igualmente.</p>
          </div>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2 pt-3">
          {event.visibility !== "PERSONAL" &&
            (event.owned || event.attending) && (
              <button
                type="button"
                disabled={busy}
                className={`${primary} inline-flex items-center gap-2`}
                onClick={() =>
                  void perform(async () => {
                    const chat = await conversationsApi.openEvent(event.id);
                    await reloadChats();
                    closeEvent();
                    navigate(`/messages/${encodeURIComponent(chat.id)}`);
                  })
                }
              >
                <Icon name="mail" width="18" height="18" /> Abrir chat del
                evento
              </button>
            )}
          {(!event.owned || event.group) && (
            <button
              type="button"
              disabled={busy}
              className={primary}
              onClick={() => void perform(() => toggleAttendance(event.id))}
            >
              {event.attending
                ? "✓ Asistiré · Cancelar"
                : event.participantStatus === "INVITED"
                  ? "Aceptar invitación"
                  : "+ Apuntarme"}
            </button>
          )}
          {!event.owned && event.participantStatus === "INVITED" && (
            <button
              type="button"
              disabled={busy}
              className={secondary}
              onClick={() => void perform(() => declineInvitation(event.id))}
            >
              Rechazar invitación
            </button>
          )}
          {event.owned && (
            <button
              type="button"
              disabled={busy}
              className={secondary}
              onClick={() => openEdit(event.id)}
            >
              Editar
            </button>
          )}
          {event.owned && (
            <button
              type="button"
              disabled={busy}
              className="cursor-pointer rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:text-rose-300"
              onClick={async () => {
                if (
                  await ask({
                    title: "¿Eliminar este evento?",
                    message: "Se avisará a quienes asisten.",
                    confirmLabel: "Eliminar",
                    danger: true,
                  })
                )
                  void perform(() => deleteEvent(event.id));
              }}
            >
              Eliminar
            </button>
          )}
          {(event.owned || event.visibility === "PUBLIC") && (
            <button
              type="button"
              className={secondary}
              onClick={() => openDuplicate(event)}
            >
              Duplicar plan
            </button>
          )}
          {event.visibility === "PUBLIC" && (
            <button
              type="button"
              className={secondary}
              onClick={() =>
                void perform(async () => {
                  if (!navigator.clipboard)
                    throw new Error("Portapapeles no disponible");
                  await navigator.clipboard.writeText(
                    `${event.title} — ${eventDateLabel(event, true)} — ${
                      event.location
                    }`,
                  );
                  toast("Plan copiado al portapapeles");
                })
              }
            >
              Compartir plan
            </button>
          )}
          {!event.owned && (
            <p className="w-full text-xs text-slate-500">
              Solo el organizador puede invitar a otras personas.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function EventDetailsDialog() {
  const { selectedEvent, closeEvent } = useApp();
  if (!selectedEvent) return null;
  return (
    <div
      className="fixed inset-0 z-30 grid place-items-center bg-slate-950/70 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeEvent();
      }}
    >
      <Detail key={selectedEvent.id} />
    </div>
  );
}
