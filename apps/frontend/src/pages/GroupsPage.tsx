import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../app/AppProvider";
import { useAuth } from "../app/AuthProvider";
import { useToast } from "../app/ToastProvider";
import { useConfirm } from "../app/ConfirmProvider";
import {
  modulesApi,
  type Group,
  type GroupMember,
  type GroupSummary,
} from "../services/modules";
import { Badge, Button, Card, Field, Input, Spinner } from "../components/ui/Controls";
import { PageHeading } from "../components/ui/PageHeading";

const message = (e: unknown) => (e instanceof Error ? e.message : "Operación fallida");

export function GroupsPage() {
  const { friends, events, reloadEvents, openEvent, openCreateForGroup } = useApp();
  const { user } = useAuth();
  const toast = useToast();
  const ask = useConfirm();
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [selected, setSelected] = useState<Group | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  const isAdmin = selected?.myRole === "ADMIN";

  // Eventos del grupo seleccionado, a partir de los eventos que ya carga la app
  const groupEvents = selected
    ? events
        .filter((e) => e.group?.id === selected.id)
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    : [];

  // Ejecuta una acción con indicador de carga y toasts de éxito o error
  async function run(work: () => Promise<void>, success?: string) {
    setBusy(true);
    try {
      await work();
      if (success) toast(success);
    } catch (e) {
      toast(message(e), true);
    } finally {
      setBusy(false);
    }
  }

  const loadGroups = useCallback(async () => {
    setGroups(await modulesApi.groups());
  }, []);

  useEffect(() => {
    let live = true;
    modulesApi
      .groups()
      .then((g) => {
        if (live) setGroups(g);
      })
      .catch((e) => {
        if (live) toast(message(e), true);
      });
    return () => {
      live = false;
    };
  }, [toast]);

  function clear() {
    setSelected(null);
    setName("");
    setDescription("");
  }

  async function refresh(id: string) {
    const g = await modulesApi.group(id);
    setSelected(g);
    setName(g.name);
    setDescription(g.description ?? "");
    await loadGroups();
  }

  // Al salir del grupo o borrarlo, ya no se ve; se vuelve a la lista
  async function leaveView() {
    clear();
    await loadGroups();
    await reloadEvents();
  }

  function memberActions(m: GroupMember) {
    if (!selected || !isAdmin || m.user.id === user?.id) return null;
    const id = selected.id;
    const isMemberAdmin = m.role === "ADMIN";
    return (
      <div className="flex gap-2">
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() =>
            void run(
              async () => {
                await modulesApi.setRole(id, m.user.id, isMemberAdmin ? "MEMBER" : "ADMIN");
                await refresh(id);
              },
              isMemberAdmin
                ? `${m.user.displayName} ya no es admin`
                : `${m.user.displayName} ahora es admin`,
            )
          }
        >
          {isMemberAdmin ? "Quitar admin" : "Hacer admin"}
        </Button>
        <Button
          variant="danger"
          disabled={busy}
          onClick={async () => {
            if (
              await ask({
                title: `¿Expulsar a ${m.user.displayName}?`,
                message: "Dejará de ver el grupo y sus eventos.",
                confirmLabel: "Expulsar",
                danger: true,
              })
            )
              void run(async () => {
                await modulesApi.removeMember(id, m.user.id);
                await refresh(id);
                await reloadEvents();
              }, `${m.user.displayName} ya no está en el grupo`);
          }}
        >
          Expulsar
        </Button>
      </div>
    );
  }

  return (
    <>
      <PageHeading title="Grupos" description="Organiza planes con tus grupos de amigos." />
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
            {g.name} ({g.memberCount})
          </Button>
        ))}
      </div>
      {busy && <Spinner />}
      <Card className="space-y-3">
        {(!selected || isAdmin) && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void run(
                async () => {
                  const g = await modulesApi.saveGroup(name.trim(), description.trim(), selected?.id);
                  await refresh(g.id);
                },
                selected ? "Grupo actualizado" : "Grupo creado",
              );
            }}
          >
            <Field label="Nombre">
              <Input
                required
                minLength={2}
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label="Descripción">
              <Input
                maxLength={300}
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
                onClick={async () => {
                  if (
                    await ask({
                      title: `¿Eliminar el grupo «${selected.name}»?`,
                      message: "Se borrarán también sus eventos y se avisará a los miembros.",
                      confirmLabel: "Eliminar",
                      danger: true,
                    })
                  )
                    void run(async () => {
                      await modulesApi.deleteGroup(selected.id);
                      await leaveView();
                    }, "Grupo eliminado");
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
            {selected.description && <p>{selected.description}</p>}
            <Button
              variant="secondary"
              disabled={busy}
              onClick={async () => {
                if (
                  await ask({
                    title: `¿Salir de «${selected.name}»?`,
                    message: "Dejarás de ver el grupo y sus eventos.",
                    confirmLabel: "Salir",
                    danger: true,
                  })
                )
                  void run(async () => {
                    await modulesApi.leaveGroup(selected.id);
                    await leaveView();
                  }, "Has salido del grupo");
              }}
            >
              Salir del grupo
            </Button>

            <h3 className="font-semibold">Miembros ({selected.members.length})</h3>
            {selected.members.map((m) => (
              <div key={m.user.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Link to={`/profile/${encodeURIComponent(m.user.id)}`}>
                    {m.user.displayName}
                  </Link>
                  {m.role === "ADMIN" && <Badge>Admin</Badge>}
                </span>
                {memberActions(m)}
              </div>
            ))}

            {isAdmin &&
              friends
                .filter((f) => !selected.members.some((m) => m.user.id === f.id))
                .map((f) => (
                  <div key={f.id} className="flex items-center justify-between">
                    {f.displayName}
                    <Button
                      disabled={busy}
                      onClick={() =>
                        void run(async () => {
                          await modulesApi.addMembers(selected.id, [f.id]);
                          await refresh(selected.id);
                          await reloadEvents();
                        }, `${f.displayName} se ha unido al grupo`)
                      }
                    >
                      Añadir
                    </Button>
                  </div>
                ))}

            <h3 className="font-semibold">Eventos</h3>
            {groupEvents.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Este grupo aún no tiene eventos.
              </p>
            )}
            {groupEvents.map((e) => (
              <Button key={e.id} variant="secondary" onClick={() => openEvent(e.id)}>
                {e.title} · {e.date} {e.time}
              </Button>
            ))}
            {isAdmin && (
              <Button
                disabled={busy}
                onClick={() => openCreateForGroup({ id: selected.id, name: selected.name })}
              >
                Nuevo evento del grupo
              </Button>
            )}
          </>
        )}
      </Card>
    </>
  );
}