import { useEffect, useState } from "react";
import { useApp } from "../app/AppProvider";
import { modulesApi, type Group } from "../services/modules";
import { features } from "../config/features";
import {
  Button,
  Card,
  Input,
  Field,
  Notice,
  Spinner,
} from "../components/ui/Controls";
import { PageHeading } from "../components/ui/PageHeading";
import { Link } from "react-router-dom";
export function GroupsPage() {
  const { friends, reloadEvents, openEvent } = useApp();
  const [groups, setGroups] = useState<Group[]>([]);
  const [selected, setSelected] = useState<Group | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Operación fallida");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    let live = true;
    if (features.groupsApi)
      modulesApi
        .groups()
        .then((g) => {
          if (live) setGroups(g);
        })
        .catch((e) => {
          if (live)
            setError(
              e instanceof Error
                ? e.message
                : "No se pudieron cargar los grupos",
            );
        });
    return () => {
      live = false;
    };
  }, []);
  function clear() {
    setSelected(null);
    setName("");
    setDescription("");
  }
  async function refresh(id: string) {
    const g = await modulesApi.group(id);
    setSelected(g);
    setName(g.name);
    setDescription(g.description);
    setGroups(await modulesApi.groups());
  }
  return (
    <>
      <PageHeading
        title="Grupos"
        description="Organiza planes con tus grupos de amigos."
      />
      {!features.groupsApi ? (
        <Notice>Integración pendiente de la API de grupos.</Notice>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Button onClick={clear} disabled={busy}>
              Nuevo grupo
            </Button>
            {groups.map((g) => (
              <Button
                key={g.id}
                variant="secondary"
                disabled={busy}
                onClick={() => void run(() => refresh(g.id))}
              >
                {g.name}
              </Button>
            ))}
          </div>
          {busy && <Spinner />}
          <Card className="space-y-3">
            {(!selected || selected.canEdit) && (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void run(async () => {
                    const g = await modulesApi.saveGroup(
                      name.trim(),
                      description.trim(),
                      selected?.id,
                    );
                    await refresh(g.id);
                  });
                }}
              >
                <Field label="Nombre">
                  <Input
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Field>
                <Field label="Descripción">
                  <Input
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </Field>
                <Button type="submit" disabled={busy || name.trim().length < 2}>
                  {selected ? "Guardar" : "Crear grupo"}
                </Button>
                {selected && (
                  <Button
                    variant="danger"
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm("¿Eliminar grupo?"))
                        void run(async () => {
                          await modulesApi.deleteGroup(selected.id);
                          clear();
                          setGroups(await modulesApi.groups());
                        });
                    }}
                  >
                    Eliminar grupo
                  </Button>
                )}
              </form>
            )}
            {selected && (
              <>
                <h2 className="text-xl font-bold">{selected.name}</h2>
                <p>{selected.description}</p>
                <h3 className="font-semibold">Miembros</h3>
                {selected.members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between">
                    <Link to={`/profile/${encodeURIComponent(m.id)}`}>
                      {m.displayName}
                    </Link>
                    {selected.canEdit && (
                      <Button
                        variant="secondary"
                        disabled={busy}
                        onClick={() =>
                          void run(async () => {
                            await modulesApi.member(selected.id, m.id, true);
                            await refresh(selected.id);
                          })
                        }
                      >
                        Quitar
                      </Button>
                    )}
                  </div>
                ))}
                {selected.canEdit &&
                  friends
                    .filter((f) => !selected.members.some((m) => m.id === f.id))
                    .map((f) => (
                      <div
                        key={f.id}
                        className="flex items-center justify-between"
                      >
                        {f.displayName}
                        <Button
                          disabled={busy}
                          onClick={() =>
                            void run(async () => {
                              await modulesApi.member(selected.id, f.id);
                              await refresh(selected.id);
                            })
                          }
                        >
                          Añadir
                        </Button>
                      </div>
                    ))}
                <h3 className="font-semibold">Eventos</h3>
                {selected.events.map((e) => (
                  <Button
                    key={e.id}
                    variant="secondary"
                    onClick={() =>
                      void run(async () => {
                        await reloadEvents();
                        openEvent(e.id);
                      })
                    }
                  >
                    {e.title}
                  </Button>
                ))}
                {selected.canEdit && (
                  <form
                    className="space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (end <= start) {
                        setError("La hora final debe ser posterior");
                        return;
                      }
                      void run(async () => {
                        await modulesApi.groupEvent(selected.id, {
                          title: eventTitle.trim(),
                          startsAt: new Date(start).toISOString(),
                          endsAt: new Date(end).toISOString(),
                        });
                        setEventTitle("");
                        await refresh(selected.id);
                        await reloadEvents();
                      });
                    }}
                  >
                    <Field label="Nuevo evento">
                      <Input
                        required
                        minLength={2}
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                      />
                    </Field>
                    <Field label="Inicio">
                      <Input
                        required
                        type="datetime-local"
                        value={start}
                        onChange={(e) => setStart(e.target.value)}
                      />
                    </Field>
                    <Field label="Fin">
                      <Input
                        required
                        type="datetime-local"
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                      />
                    </Field>
                    <Button type="submit" disabled={busy}>
                      Crear evento de grupo
                    </Button>
                  </form>
                )}
              </>
            )}
          </Card>
        </>
      )}
      {error && <Notice error>{error}</Notice>}
    </>
  );
}
