import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../app/AppProvider";
import { useAuth } from "../app/AuthProvider";
import { useToast } from "../app/ToastProvider";
import { useConfirm } from "../app/ConfirmProvider";
import { useRealtime } from "../app/RealtimeProvider";
import {
  modulesApi,
  type Group,
  type GroupMember,
  type GroupSummary,
} from "../services/modules";
import { EventCard } from "../components/events/EventCard";
import {
  GroupFormDialog,
  type GroupFormValues,
} from "../components/groups/GroupFormDialog";
import { uploadsApi } from "../services/uploads";
import { AddMembersDialog } from "../components/groups/AddMembersDialog";
import { Avatar } from "../components/ui/Avatar";
import { Badge, Button, Spinner } from "../components/ui/Controls";
import { Icon } from "../components/ui/Icon";
import {
  danger,
  muted,
  pageTitle,
  secondary,
  surface,
} from "../components/ui/styles";
import { eventInterval } from "../utils/dates";

type Tab = "events" | "members";
type Dialog = "create" | "edit" | "members" | null;
const small = "!px-3 !py-2 !text-xs";

export function GroupsPage() {
  const { friends, events, reloadEvents, openEvent, openCreateForGroup } =
    useApp();
  const { user } = useAuth();
  const toast = useToast();
  const ask = useConfirm();
  const { version } = useRealtime();
  const [groups, setGroups] = useState<GroupSummary[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [tab, setTab] = useState<Tab>("events");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);

  const loadGroups = useCallback(
    async () => setGroups(await modulesApi.groups()),
    [],
  );

  useEffect(() => {
    loadGroups().catch(() => {
      setGroups([]);
      toast("No se pudieron cargar los grupos", true);
    });
  }, [loadGroups, toast]);

  useEffect(() => {
    if (!selectedId) return;
    let live = true;
    modulesApi
      .group(selectedId)
      .then((g) => live && setGroup(g))
      .catch(() => live && toast("No se pudo cargar el grupo", true));
    return () => {
      live = false;
    };
  }, [selectedId, toast]);

  useEffect(() => {
    if (!selectedId) return;
    let live = true;
    modulesApi
      .group(selectedId)
      .then((g) => live && setGroup(g))
      .catch(() => live && toast("No se pudo cargar el grupo", true));
    return () => {
      live = false;
    };
  }, [selectedId, toast]);

  useEffect(() => {
    if (!version) return;
    loadGroups().catch(() => undefined);
    if (!selectedId) return;
    modulesApi
      .group(selectedId)
      .then(setGroup)
      .catch(() => {
        setGroup(null);
        setSelectedId(null);
      });
  }, [version]);

  function select(id: string | null) {
    if (id === selectedId) return;
    setGroup(null);
    setTab("events");
    setSelectedId(id);
  }

  async function run(work: () => Promise<void>, success?: string) {
    setBusy(true);
    try {
      await work();
      if (success) toast(success);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Operación fallida", true);
    } finally {
      setBusy(false);
    }
  }

  async function refresh(id: string) {
    setGroup(await modulesApi.group(id));
    await loadGroups();
  }

  const summary = groups?.find((g) => g.id === selectedId) ?? null;
  const isAdmin = summary?.myRole === "ADMIN";
  const now = new Date();
  const groupEvents = events
    .filter((e) => e.group?.id === selectedId && eventInterval(e)[1] >= now)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const addable = group
    ? friends.filter((f) => !group.members.some((m) => m.user.id === f.id))
    : [];

  async function toInput(d: GroupFormValues) {
    const imageUrl = d.imageUrl?.startsWith("data:")
      ? await uploadsApi.image(d.imageUrl)
      : d.imageUrl;
    return { name: d.name, description: d.description, imageUrl };
  }

  const create = (d: GroupFormValues) =>
    run(async () => {
      const created = await modulesApi.saveGroup(await toInput(d));
      if (d.memberIds.length)
        await modulesApi.addMembers(created.id, d.memberIds);
      setDialog(null);
      await loadGroups();
      select(created.id);
      await reloadEvents();
    }, "Grupo creado");

  const edit = (d: GroupFormValues) =>
    selectedId &&
    run(async () => {
      await modulesApi.saveGroup(await toInput(d), selectedId);
      setDialog(null);
      await refresh(selectedId);
      await reloadEvents();
    }, "Grupo actualizado");

  async function leaveOrDelete(remove: boolean) {
    if (!group) return;
    const ok = await ask(
      remove
        ? {
            title: `¿Eliminar "${group.name}"?`,
            message: "Se borrarán el grupo y todos sus eventos.",
            confirmLabel: "Eliminar grupo",
            danger: true,
          }
        : {
            title: `¿Salir de "${group.name}"?`,
            message: "Dejarás de ver y asistir a sus eventos.",
            confirmLabel: "Salir del grupo",
            danger: true,
          },
    );

    if (!ok) return;
    await run(
      async () => {
        if (remove) await modulesApi.deleteGroup(group.id);
        else await modulesApi.leaveGroup(group.id);
        select(null);
        await loadGroups();
        await reloadEvents();
      },
      remove ? "Grupo eliminado" : "Has salido del grupo",
    );
  }

  const addMembers = (ids: string[]) =>
    selectedId &&
    run(async () => {
      await modulesApi.addMembers(selectedId, ids);
      setDialog(null);
      await refresh(selectedId);
      await reloadEvents();
    }, "Miembros añadidos");

  const toggleRole = (m: GroupMember) =>
    selectedId &&
    run(async () => {
      await modulesApi.setRole(
        selectedId,
        m.user.id,
        m.role === "ADMIN" ? "MEMBER" : "ADMIN",
      );
      await refresh(selectedId);
    }, "Rol actualizado");

  async function kick(m: GroupMember) {
    if (!selectedId) return;
    const ok = await ask({
      title: `¿Expulsar a ${m.user.displayName}?`,
      confirmLabel: "Expulsar",
      danger: true,
    });
    if (!ok) return;
    await run(async () => {
      await modulesApi.removeMember(selectedId, m.user.id);
      await refresh(selectedId);
      await reloadEvents();
    }, `${m.user.displayName} ha sido expulsado`);
  }

  function content() {
    if (groups && groups.length === 0)
      return (
        <div className="grid flex-1 place-items-center p-8 text-center">
          <div>
            <p className="mb-3 text-4xl">👥</p>
            <p className={`mb-4 ${muted}`}>
              Crea un grupo para organizar planes con tus amigos.
            </p>
            <Button onClick={() => setDialog("create")}>
              Crear tu primer grupo
            </Button>
          </div>
        </div>
      );
    if (!selectedId)
      return (
        <p className={`grid flex-1 place-items-center p-8 ${muted}`}>
          Selecciona un grupo
        </p>
      );
    if (!group)
      return (
        <div className="p-5">
          <Spinner />
        </div>
      );
    return (
      <>
        {/* Header */}
        <div className="flex flex-wrap items-start gap-3 border-b border-slate-200 p-4 dark:border-slate-700">
          <button
            type="button"
            className="mt-1 md:hidden"
            aria-label="Volver a grupos"
            onClick={() => select(null)}
          >
            <Icon name="back" />
          </button>
          <Avatar name={group.name} imageUrl={group.imageUrl} />
          <div className="min-w-0 flex-1">
            <h2 className="[overflow-wrap:anywhere] text-xl font-bold">
              {group.name}
            </h2>
            {group.description && (
              <p className={`mt-1 [overflow-wrap:anywhere] ${muted}`}>
                {group.description}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <button
                type="button"
                className={`${secondary} ${small}`}
                disabled={busy}
                onClick={() => setDialog("edit")}
              >
                Editar
              </button>
            )}
            <button
              type="button"
              className={`${danger} ${small}`}
              disabled={busy}
              onClick={() => void leaveOrDelete(false)}
            >
              Salir del grupo
            </button>
            {isAdmin && (
              <button
                type="button"
                className={`${danger} ${small}`}
                disabled={busy}
                onClick={() => void leaveOrDelete(true)}
              >
                Eliminar grupo
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          className="flex gap-1 border-b border-slate-200 px-4 dark:border-slate-700"
        >
          {(["events", "members"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-semibold ${
                tab === t
                  ? "border-violet-600 text-violet-700 dark:border-violet-400 dark:text-violet-300"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
              }`}
            >
              {t === "events"
                ? "Eventos"
                : `Miembros (${group.members.length})`}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto p-4">
          {tab === "events" ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">Próximos eventos</h3>
                {isAdmin && (
                  <Button
                    className={small}
                    onClick={() =>
                      openCreateForGroup({ id: group.id, name: group.name })
                    }
                  >
                    + Nuevo evento
                  </Button>
                )}
              </div>
              {groupEvents.length ? (
                <div className="event-grid gap-4">
                  {groupEvents.map((e) => (
                    <EventCard
                      key={e.id}
                      event={e}
                      onClick={() => openEvent(e.id)}
                    />
                  ))}
                </div>
              ) : (
                <p className={muted}>El grupo no tiene eventos próximos.</p>
              )}
            </>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">Miembros</h3>
                {isAdmin && (
                  <Button
                    className={small}
                    onClick={() => setDialog("members")}
                  >
                    + Añadir miembros
                  </Button>
                )}
              </div>
              <ul className="grid gap-2">
                {group.members.map((m) => {
                  const me = m.user.id === user?.id;
                  return (
                    <li
                      key={m.user.id}
                      className="flex flex-wrap items-center gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Avatar
                        name={m.user.displayName}
                        imageUrl={m.user.avatarUrl}
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/profile/${encodeURIComponent(m.user.id)}`}
                          className="block truncate text-sm font-semibold hover:underline"
                        >
                          {m.user.displayName}
                          {me && " (tú)"}
                        </Link>
                        <span className="block truncate text-xs text-slate-500">
                          @{m.user.username}
                        </span>
                      </div>
                      {m.role === "ADMIN" && <Badge>Admin</Badge>}
                      {isAdmin && !me && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className={`${secondary} ${small}`}
                            disabled={busy}
                            onClick={() => void toggleRole(m)}
                          >
                            {m.role === "ADMIN"
                              ? "Quitar admin"
                              : "Hacer admin"}
                          </button>
                          <button
                            type="button"
                            className={`${danger} ${small}`}
                            disabled={busy}
                            onClick={() => void kick(m)}
                          >
                            Expulsar
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className={`mb-4 ${pageTitle}`}>Grupos</h1>
      <div
        className={`${surface} grid min-h-[320px] min-w-0 overflow-hidden md:h-[min(75dvh,720px)] md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]`}
      >
        {/* Group list */}
        <aside
          className={`${
            selectedId ? "hidden md:flex" : "flex"
          } min-h-0 min-w-0 flex-col border-slate-200 md:border-r dark:border-slate-700`}
        >
          <div className="border-b border-slate-200 p-3 dark:border-slate-700">
            <Button
              className="w-full"
              disabled={busy}
              onClick={() => setDialog("create")}
            >
              + Nuevo grupo
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {groups === null ? (
              <div className="p-4">
                <Spinner />
              </div>
            ) : groups.length === 0 ? (
              <p className={`p-4 ${muted}`}>Aún no tienes grupos.</p>
            ) : (
              groups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => select(g.id)}
                  aria-current={g.id === selectedId}
                  className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left ${
                    g.id === selectedId
                      ? "bg-violet-100 dark:bg-violet-900/40"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Avatar name={g.name} imageUrl={g.imageUrl} />
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-sm">{g.name}</strong>
                    <small className="block truncate text-xs text-slate-500 dark:text-slate-400">
                      {g.memberCount}{" "}
                      {g.memberCount === 1 ? "miembro" : "miembros"}
                      {g.myRole === "ADMIN" && " · Admin"}
                    </small>
                  </span>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Selected group */}
        <section
          className={`${
            selectedId ? "flex" : "hidden md:flex"
          } min-h-0 min-w-0 flex-col`}
        >
          {content()}
        </section>
      </div>

      {dialog === "create" && (
        <GroupFormDialog
          friends={friends}
          busy={busy}
          onSave={(d) => void create(d)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "edit" && group && (
        <GroupFormDialog
          initial={group}
          busy={busy}
          onSave={(d) => void edit(d)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "members" && (
        <AddMembersDialog
          friends={addable}
          hasFriends={friends.length > 0}
          busy={busy}
          onAdd={(ids) => void addMembers(ids)}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
