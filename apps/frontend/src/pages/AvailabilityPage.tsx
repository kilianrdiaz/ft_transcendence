import { useState } from "react";
import { useApp } from "../app/AppProvider";
import { modulesApi, type Slot } from "../services/modules";
import { features } from "../config/features";
import { Button, Card, Field, Input, Notice } from "../components/ui/Controls";
import { PageHeading } from "../components/ui/PageHeading";
import { eventsApi } from "../services/events";
export function AvailabilityPage() {
  const { friends, reloadEvents } = useApp();
  const [ids, setIds] = useState<string[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [duration, setDuration] = useState(60);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [chosen, setChosen] = useState<Slot | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Operación fallida");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        title="Buscar un hueco"
        description="Encuentra franjas comunes sin mostrar los eventos privados de tus amigos."
      />
      <Card className="space-y-3">
        {!features.availabilityApi ? (
          <p>Pendiente de la API de disponibilidad.</p>
        ) : (
          <>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setSlots([]);
                setChosen(null);
                if (
                  !ids.length ||
                  !from ||
                  !to ||
                  to <= from ||
                  duration < 15
                ) {
                  setError("Selecciona amigos y un rango válido");
                  return;
                }
                void run(async () => {
                  setSlots(
                    await modulesApi.slots(
                      ids,
                      new Date(from).toISOString(),
                      new Date(to).toISOString(),
                      duration,
                    ),
                  );
                });
              }}
            >
              <fieldset>
                <legend>Amigos</legend>
                {friends.map((f) => (
                  <label key={f.id} className="block">
                    <input
                      type="checkbox"
                      checked={ids.includes(f.id)}
                      onChange={(e) => {
                        setChosen(null);
                        setSlots([]);
                        setIds((old) =>
                          e.target.checked
                            ? [...old, f.id]
                            : old.filter((id) => id !== f.id),
                        );
                      }}
                    />{" "}
                    {f.displayName}
                  </label>
                ))}
              </fieldset>
              <Field label="Desde">
                <Input
                  type="datetime-local"
                  required
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    setChosen(null);
                    setSlots([]);
                  }}
                />
              </Field>
              <Field label="Hasta">
                <Input
                  type="datetime-local"
                  required
                  value={to}
                  onChange={(e) => {
                    setTo(e.target.value);
                    setChosen(null);
                    setSlots([]);
                  }}
                />
              </Field>
              <Field label="Duración (minutos)">
                <Input
                  type="number"
                  min={15}
                  max={1440}
                  required
                  value={duration}
                  onChange={(e) => {
                    setDuration(Number(e.target.value));
                    setChosen(null);
                    setSlots([]);
                  }}
                />
              </Field>
              <Button type="submit" disabled={busy}>
                Buscar
              </Button>
            </form>
            <ul>
              {slots.map((s) => (
                <li key={s.startsAt}>
                  <Button variant="secondary" onClick={() => setChosen(s)}>
                    {new Date(s.startsAt).toLocaleString("es-ES")} –{" "}
                    {new Date(s.endsAt).toLocaleString("es-ES")}
                  </Button>
                </li>
              ))}
            </ul>
            {chosen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void run(async () => {
                    await eventsApi.create({
                      title: title.trim(),
                      startsAt: chosen.startsAt,
                      endsAt: chosen.endsAt,
                      description: null,
                      location: null,
                      allDay: false,
                      visibility: "PRIVATE",
                      category: "Otros",
                      color: "#7c3aed",
                      imageUrl: null,
                      inviteeIds: ids,
                    });
                    await reloadEvents();
                    setChosen(null);
                    setInfo("Plan creado");
                  });
                }}
              >
                <Field label="Título del nuevo plan">
                  <Input
                    required
                    minLength={2}
                    maxLength={100}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </Field>
                <Button
                  type="submit"
                  disabled={busy || title.trim().length < 2}
                >
                  Crear plan en esta franja
                </Button>
              </form>
            )}
          </>
        )}
        {error && <Notice error>{error}</Notice>}
        {info && <Notice>{info}</Notice>}
      </Card>
    </>
  );
}
