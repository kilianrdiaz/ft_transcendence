import { TimeInput24 } from "../ui/TimeInput24";
import { SpanishDateInput } from "../ui/SpanishDateInput";
import { IllustrationPicker } from "./IllustrationPicker";
import { Icon } from "../ui/Icon";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useApp } from "../../app/AppProvider";
import {
  categories,
  defaultEventForm,
  eventColors,
} from "../../data/eventOptions";
import { findOverlaps } from "../../utils/overlaps";
import { eventDateLabel, eventInterval } from "../../utils/dates";
import type { EventFormValues, Visibility } from "../../types";
import { ImagePicker } from "../ui/ImagePicker";
import { FriendPicker } from "./FriendPicker";
import { field, primary, secondary, sectionTitle, surface } from "../ui/styles";
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
      {label}
      {children}
    </label>
  );
}

export function EventFormDialog() {
  const {
    creating,
    editingEvent,
    duplicateEvent,
    initialDate,
    closeCreate,
    saveEvent,
    friends,
    events,
    creatingGroup,
  } = useApp();
  const groupName = creatingGroup?.name ?? editingEvent?.group?.name ?? null;
  const isGroup = groupName !== null;
  const [form, setForm] = useState<EventFormValues>(() => defaultEventForm());
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!creating) return;
    const source = editingEvent ?? duplicateEvent;
    setForm(
      source
        ? {
            title: source.title,
            description: source.description,
            location: source.location,
            date: source.date,
            endDate: source.endDate,
            time: source.time,
            endTime: source.endTime,
            category: source.category,
            color: source.color,
            imageUrl: source.imageUrl,
            illustrationIndex: source.illustrationIndex ?? null,
            visibility: duplicateEvent ? "PERSONAL" : source.visibility,
            inviteeIds: [],
          }
        : {
            ...defaultEventForm(initialDate),
            ...(creatingGroup ? { visibility: "GROUP" as const } : {}),
          },
    );
    setError("");
  }, [
    creating,
    editingEvent?.id,
    duplicateEvent?.id,
    initialDate,
    creatingGroup?.id,
  ]);

  const conflicts = useMemo(
    () =>
      creating
        ? findOverlaps(
            form,
            events.filter((e) => e.owned || e.attending),
            editingEvent?.id,
          )
        : [],
    [creating, form, events, editingEvent?.id],
  );

  const dialogRef = useDialogFocus(creating, () => {
    if (!busy) closeCreate();
  });

  if (!creating) return null;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (!form.date || !form.endDate || !form.time || !form.endTime) {
      setError("Completa las fechas y horas de inicio y fin.");
      return;
    }
    const [start, end] = eventInterval(form).map((d) => d.getTime());
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      setError("La fecha y hora de fin deben ser posteriores al inicio.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await saveEvent(form);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al guardar el evento",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-slate-950/70 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) closeCreate();
      }}
    >
      <section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
        className={`${surface} max-h-[92dvh] w-full max-w-xl overflow-y-auto p-5 sm:p-7`}
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            id="event-form-title"
            className={`${sectionTitle} min-w-0 [overflow-wrap:anywhere]`}
          >
            {editingEvent
              ? "Editar evento"
              : isGroup
                ? `Nuevo evento de ${groupName}`
                : "Crear evento"}
          </h2>
          <button
            type="button"
            disabled={busy}
            className={`${secondary} shrink-0`}
            aria-label="Cerrar formulario"
            onClick={closeCreate}
          >
            <Icon name="close" />
          </button>
        </div>
        <form className="grid min-w-0 gap-4" onSubmit={(e) => void submit(e)}>
          <ImagePicker
            label="Foto del evento"
            value={form.imageUrl}
            onChange={(imageUrl) => setForm((old) => ({ ...old, imageUrl }))}
          />
          <Field label="Título">
            <input
              className={field}
              required
              minLength={2}
              maxLength={100}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ej. Cena en la terraza"
            />
          </Field>
          <Field label="Descripción">
            <textarea
              className={`${field} min-h-24 resize-y`}
              maxLength={3000}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="¿En qué consiste el plan?"
            />
          </Field>
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <div className="grid min-w-0 content-start gap-2">
              <label htmlFor="event-date" className="text-sm font-semibold">
                Fecha de inicio
              </label>
              <SpanishDateInput
                id="event-date"
                required
                value={form.date}
                onChange={(date) =>
                  setForm((old) => ({
                    ...old,
                    date,
                    endDate:
                      date &&
                      (!old.endDate ||
                        old.endDate === old.date ||
                        old.endDate < date)
                        ? date
                        : old.endDate,
                  }))
                }
              />
              <span className="text-sm font-semibold">
                Hora de inicio (24 h)
              </span>
              <TimeInput24
                label="Hora de inicio"
                value={form.time}
                onChange={(time) => setForm((old) => ({ ...old, time }))}
              />
            </div>
            <div className="grid min-w-0 content-start gap-2">
              <label htmlFor="event-end-date" className="text-sm font-semibold">
                Fecha de fin
              </label>
              <SpanishDateInput
                id="event-end-date"
                required
                value={form.endDate}
                onChange={(endDate) => setForm((old) => ({ ...old, endDate }))}
              />
              <span className="text-sm font-semibold">Hora de fin (24 h)</span>
              <TimeInput24
                label="Hora de fin"
                value={form.endTime}
                onChange={(endTime) => setForm((old) => ({ ...old, endTime }))}
              />
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Para un plan de varios días, selecciona una fecha de fin distinta de
            la de inicio.
          </p>
          <Field label="Ubicación">
            <input
              className={field}
              maxLength={180}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="¿Dónde quedáis?"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Categoría">
              <select
                className={field}
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value,
                    illustrationIndex: null,
                  })
                }
              >
                {categories.slice(1).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            {isGroup ? (
              <Field label="Privacidad">
                <p className="min-w-0 py-2 text-sm [overflow-wrap:anywhere]">
                  Solo los miembros de {groupName}
                </p>
              </Field>
            ) : (
              <Field label="Privacidad">
                <select
                  className={field}
                  value={form.visibility}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      visibility: e.target.value as Visibility,
                      inviteeIds:
                        e.target.value === "PERSONAL" ? [] : form.inviteeIds,
                    })
                  }
                >
                  <option value="PUBLIC">Público</option>
                  <option value="SHARED">Solo amigos</option>
                  <option value="PRIVATE">Solo invitados</option>
                  <option value="PERSONAL">Solo yo</option>
                </select>
              </Field>
            )}
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Color del evento</legend>
            <div className="flex flex-wrap gap-2">
              {eventColors.map((c) => (
                <button
                  type="button"
                  key={c.value}
                  title={c.label}
                  aria-label={`Color ${c.label}`}
                  aria-pressed={form.color === c.value}
                  onClick={() => setForm({ ...form, color: c.value })}
                  className={`size-9 cursor-pointer rounded-full border-4 shadow-sm ${
                    form.color === c.value
                      ? "border-slate-900 dark:border-white"
                      : "border-white dark:border-slate-800"
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
          </fieldset>
          <IllustrationPicker
            category={form.category}
            title={form.title}
            color={form.color}
            value={form.illustrationIndex}
            hasPhoto={Boolean(form.imageUrl)}
            onChange={(illustrationIndex) =>
              setForm((old) => ({ ...old, illustrationIndex }))
            }
          />
          {form.visibility !== "PERSONAL" && !isGroup && (
            <FriendPicker
              friends={friends.filter(
                (f) =>
                  !editingEvent?.participants.some((p) => p.userId === f.id),
              )}
              selected={form.inviteeIds}
              onChange={(inviteeIds) => setForm({ ...form, inviteeIds })}
            />
          )}
          {conflicts.length > 0 && (
            <div
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <strong>⚠ Coincide con {conflicts.length} plan(es)</strong>
              <ul className="mt-1 list-inside list-disc">
                {conflicts.map((c) => (
                  <li key={c.id}>
                    {c.title} ({eventDateLabel(c, true)})
                  </li>
                ))}
              </ul>
              <p className="mt-2">
                Puedes cambiar las fechas u horas o guardar igualmente.
              </p>
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm font-semibold text-rose-600">
              {error}
            </p>
          )}
          <p className="text-xs text-slate-500">
            Los eventos y las imágenes se guardan en el servidor y podrán verse
            desde otros dispositivos.
          </p>
          <div className="mt-3 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              disabled={busy}
              className={secondary}
              onClick={closeCreate}
            >
              Cancelar
            </button>
            <button type="submit" disabled={busy} className={primary}>
              {busy
                ? "Guardando…"
                : editingEvent
                  ? "Guardar cambios"
                  : conflicts.length
                    ? "Crear igualmente"
                    : "Crear evento"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
