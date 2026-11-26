import { useToast } from "./ToastProvider";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePersistentState } from "../hooks/usePersistentState";
import { useAuth } from "./AuthProvider";
import { eventsApi, fromApiEvent, toEventRequest } from "../services/events";
import { uploadsApi } from "../services/uploads";
import { friendsApi, type ApiFriend } from "../services/friends";
import type { EventFormValues, EventItem, Theme } from "../types";
import { modulesApi } from "../services/modules";

type AppState = {
  theme: Theme;
  toggleTheme: () => void;
  events: EventItem[];
  eventsLoading: boolean;
  eventsError: string | null;
  reloadEvents: () => Promise<void>;
  friends: ApiFriend[];
  reloadFriends: () => Promise<void>;
  search: string;
  setSearch: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  selectedEvent: EventItem | undefined;
  openEvent: (id: string) => void;
  closeEvent: () => void;
  creating: boolean;
  editingEvent: EventItem | undefined;
  duplicateEvent: EventItem | undefined;
  openDuplicate: (event: EventItem) => void;
  initialDate: string | undefined;
  openCreate: (date?: string) => void;
  creatingGroup: { id: string; name: string } | null;
  openCreateForGroup: (group: { id: string; name: string }) => void;
  openEdit: (id: string) => void;
  closeCreate: () => void;
  saveEvent: (form: EventFormValues) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  toggleAttendance: (id: string) => Promise<void>;
  declineInvitation: (id: string) => Promise<void>;
  inviteFriends: (id: string, ids: string[]) => Promise<void>;
  removeParticipant: (eventId: string, userId: string) => Promise<void>;
};
const Context = createContext<AppState | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const toast = useToast();
  const [theme, setTheme] = usePersistentState<Theme>("social-theme", "light");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [friends, setFriends] = useState<ApiFriend[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [duplicateEvent, setDuplicateEvent] = useState<EventItem | undefined>();
  const [creating, setCreating] = useState(false);
  const [creatingGroup, setCreatingGroup] = useState<{ id: string; name: string } | null>(null);
  const [initialDate, setInitialDate] = useState<string | undefined>();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  const reloadEvents = useCallback(async () => {
    if (!user) {
      setEvents([]);
      setEventsError(null);
      return;
    }
    setEventsLoading(true);
    setEventsError(null);
    try {
      setEvents((await eventsApi.list()).map(fromApiEvent));
    } catch (error) {
      setEventsError(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar los eventos",
      );
    } finally {
      setEventsLoading(false);
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const reloadFriends = useCallback(async () => {
    if (!user) {
      setFriends([]);
      return;
    }
    try {
      setFriends(await friendsApi.list());
    } catch {
      setFriends([]);
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    void reloadEvents();
    void reloadFriends();
  }, [reloadEvents, reloadFriends]);

  const saveEvent = async (form: EventFormValues) => {
    try {
      if (!user) throw new Error("Debes iniciar sesión");
      const imageUrl = form.imageUrl?.startsWith("data:")
        ? await uploadsApi.image(form.imageUrl)
        : form.imageUrl;
      const data = toEventRequest({ ...form, imageUrl });
      if (editingId) await eventsApi.update(editingId, data);
      else if (creatingGroup) {
        // Un evento de grupo no lleva visibilidad ni invitados: participan todos los miembros
        const { visibility: _visibility, inviteeIds: _inviteeIds, ...groupData } = data;
        await modulesApi.createGroupEvent(creatingGroup.id, groupData);
      } else await eventsApi.create(data);
      await reloadEvents();
      setCreating(false);
      setEditingId(null);
      setDuplicateEvent(undefined);
      setCreatingGroup(null);
      toast("Evento guardado");
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "No se pudo completar la acción",
        true,
      );
      throw e;
    }
  };
  const deleteEvent = async (id: string) => {
    try {
      if (!user) throw new Error("Debes iniciar sesión");
      await eventsApi.remove(id);
      setSelectedId(null);
      await reloadEvents();
      toast("Evento eliminado");
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "No se pudo completar la acción",
        true,
      );
      throw e;
    }
  };
  const toggleAttendance = async (id: string) => {
    try {
      if (!user) throw new Error("Debes iniciar sesión");
      const event = events.find((e) => e.id === id);
      if (!event || event.owned) return;
      if (event.attending) await eventsApi.cancelAttendance(id);
      else await eventsApi.attend(id);
      await reloadEvents();
      toast("Asistencia actualizada");
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "No se pudo completar la acción",
        true,
      );
      throw e;
    }
  };
  const declineInvitation = async (id: string) => {
    try {
      if (!user) throw new Error("Inicia sesión");
      await eventsApi.decline(id);
      await reloadEvents();
      toast("Invitación rechazada");
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "No se pudo completar la acción",
        true,
      );
      throw e;
    }
  };
  const inviteFriends = async (id: string, ids: string[]) => {
    try {
      if (!user) throw new Error("Inicia sesión");
      await eventsApi.invite(id, ids);
      await reloadEvents();
      toast("Invitación enviada");
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "No se pudo completar la acción",
        true,
      );
      throw e;
    }
  };
  const removeParticipant = async (eventId: string, userId: string) => {
    try {
      if (!user) throw new Error("Inicia sesión");
      await eventsApi.removeParticipant(eventId, userId);
      await reloadEvents();
      toast("Participante eliminado");
    } catch (e) {
      toast(
        e instanceof Error ? e.message : "No se pudo completar la acción",
        true,
      );
      throw e;
    }
  };
  const selectedEvent = events.find((e) => e.id === selectedId);
  const editingEvent = events.find((e) => e.id === editingId);
  return (
    <Context.Provider
      value={{
        theme,
        toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
        events,
        eventsLoading,
        eventsError,
        reloadEvents,
        friends,
        reloadFriends,
        search,
        setSearch,
        category,
        setCategory,
        selectedEvent,
        openEvent: (id) => {
          if (events.some((e) => e.id === id)) {
            setSelectedId(id);
            return;
          }
          void eventsApi
            .byId(id)
            .then((dto) => {
              setEvents((old) => [
                ...old.filter((e) => e.id !== id),
                fromApiEvent(dto),
              ]);
              setSelectedId(id);
            })
            .catch((e) =>
              toast(
                e instanceof Error ? e.message : "Evento no disponible",
                true,
              ),
            );
        },
        closeEvent: () => setSelectedId(null),
        creating,
        creatingGroup,
        openCreateForGroup: (group) => {
          setDuplicateEvent(undefined);
          setSelectedId(null);
          setEditingId(null);
          setInitialDate(undefined);
          setCreatingGroup(group);
          setCreating(true);
        },
        editingEvent,
        initialDate,
        duplicateEvent,
        openDuplicate: (event) => {
          if (!event.owned && event.visibility !== "PUBLIC") return;
          setSelectedId(null);
          setEditingId(null);
          setDuplicateEvent(event);
          setInitialDate(undefined);
          setCreatingGroup(null);
          setCreating(true);
        },
        openCreate: (date) => {
          setDuplicateEvent(undefined);
          setSelectedId(null);
          setEditingId(null);
          setInitialDate(date);
          setCreatingGroup(null);
          setCreating(true);
        },
        openEdit: (id) => {
          const e = events.find((item) => item.id === id);
          if (!e?.owned) return;
          setDuplicateEvent(undefined);
          setSelectedId(null);
          setEditingId(id);
          setInitialDate(undefined);
          setCreatingGroup(null);
          setCreating(true);
        },
        closeCreate: () => {
          setDuplicateEvent(undefined);
          setCreating(false);
          setCreatingGroup(null);
          setEditingId(null);
        },
        saveEvent,
        deleteEvent,
        toggleAttendance,
        declineInvitation,
        inviteFriends,
        removeParticipant,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useApp(): AppState {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useApp requiere AppProvider");
  return ctx;
}
