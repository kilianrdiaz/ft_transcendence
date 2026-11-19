import { features } from "../config/features";
import { searchEvents, fromApiEvent } from "../services/events";
import { Button, Spinner } from "../components/ui/Controls";
import type { EventItem } from "../types";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../app/AppProvider";
import { categories } from "../data/mockData";
import { EventCard } from "../components/events/EventCard";
import { Avatar } from "../components/ui/Avatar";
import { PageHeading } from "../components/ui/PageHeading";
import { EmptyState } from "../components/ui/EmptyState";
import { field, primary, surface } from "../components/ui/styles";
import { friendsApi, type SearchUser } from "../services/friends";
import type { Visibility } from "../types";

/** Formato español para el usuario; el modelo interno sigue siendo YYYY-MM-DD. */
function toISODate(value: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  )
    return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function ExplorePage() {
  const {
    events,
    openEvent,
    openCreate,
    search,
    setSearch,
    category,
    setCategory,
  } = useApp();
  const [dateText, setDateText] = useState("");
  const date = dateText ? toISODate(dateText) : null;
  const invalidDate = dateText !== "" && date === null;
  const [visibility, setVisibility] = useState<Visibility | "ALL">("ALL");
  const [endText, setEndText] = useState("");
  const end = endText ? toISODate(endText) : null;
  const invalidRange = !!(endText && !end) || !!(date && end && date > end);
  const [sort, setSort] = useState("date_asc");
  const [page, setPage] = useState(1);
  const [remote, setRemote] = useState<EventItem[]>([]);
  const [total, setTotal] = useState(0);
  const [eventLoading, setEventLoading] = useState(false);
  const [eventError, setEventError] = useState("");
  const pageSize = 12;
  const [userQuery, setUserQuery] = useState("");
  const [users, setUsers] = useState<SearchUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const filtered = events.filter((e) => {
    const eligible =
      e.visibility !== "PERSONAL" &&
      (e.visibility === "PUBLIC" ||
        e.owned ||
        e.attending ||
        e.participantStatus === "INVITED" ||
        e.visibility === "SHARED");
    return (
      eligible &&
      (category === "Todos" || e.category === category) &&
      (visibility === "ALL" || e.visibility === visibility) &&
      (!dateText || (date !== null && e.date >= date)) &&
      (!endText || (end !== null && e.date <= end)) &&
      `${e.title} ${e.location} ${e.description}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  });
  useEffect(() => {
    setPage(1);
  }, [search, category, dateText, endText, visibility, sort]);
  useEffect(() => {
    if (!features.advancedSearch || invalidDate || invalidRange) return;
    const controller = new AbortController();
    setEventLoading(true);
    setEventError("");
    setRemote([]);
    const timer = window.setTimeout(() => {
      searchEvents(
        {
          q: search.trim(),
          category: category === "Todos" ? undefined : category,
          from: date ?? undefined,
          to: end ?? undefined,
          visibility: visibility === "ALL" ? undefined : visibility,
          sort,
          page,
          pageSize,
        },
        controller.signal,
      )
        .then((result) => {
          if (!controller.signal.aborted) {
            setRemote(
              result.items
                .filter((e) => e.visibility !== "PERSONAL")
                .map(fromApiEvent),
            );
            setTotal(result.total);
          }
        })
        .catch((e) => {
          if (!controller.signal.aborted)
            setEventError(e instanceof Error ? e.message : "No se pudo buscar");
        })
        .finally(() => {
          if (!controller.signal.aborted) setEventLoading(false);
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    search,
    category,
    date,
    end,
    visibility,
    sort,
    page,
    invalidDate,
    invalidRange,
    events,
  ]);
  const local = [...filtered].sort((a, b) =>
    sort === "title_asc"
      ? a.title.localeCompare(b.title, "es")
      : sort === "date_desc"
        ? (b.date + b.time).localeCompare(a.date + a.time)
        : (a.date + a.time).localeCompare(b.date + b.time),
  );
  const count = features.advancedSearch ? total : local.length;
  const displayed = features.advancedSearch
    ? remote
    : local.slice((page - 1) * pageSize, page * pageSize);
  const pages = Math.max(1, Math.ceil(count / pageSize));
  useEffect(() => {
    if (page > pages && !eventLoading) setPage(pages);
  }, [page, pages, eventLoading]);
  async function findUsers(e: FormEvent) {
    e.preventDefault();
    if (userQuery.trim().length < 2) return;
    setSearching(true);
    setError("");
    try {
      setUsers(await friendsApi.search(userQuery.trim()));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudieron buscar usuarios",
      );
    } finally {
      setSearching(false);
    }
  }
  useEffect(() => {
    if (userQuery.trim().length < 2) setUsers([]);
  }, [userQuery]);
  return (
    <>
      <PageHeading
        title="Explorar"
        description="Busca planes por categoría, fecha, privacidad y personas."
        onCreate={() => openCreate()}
      />
      <section
        className={`${surface} grid min-w-0 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4`}
        aria-label="Filtros de eventos"
      >
        <label className="min-w-0 text-sm font-semibold">
          Buscar plan
          <input
            className={`${field} mt-1`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Título, descripción o lugar"
          />
        </label>
        <label className="min-w-0 text-sm font-semibold">
          Categoría
          <select
            className={`${field} mt-1`}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 text-sm font-semibold">
          Desde (DD/MM/AAAA)
          <input
            className={`${field} mt-1`}
            type="text"
            inputMode="numeric"
            placeholder="DD/MM/AAAA"
            maxLength={10}
            value={dateText}
            onChange={(e) => setDateText(e.target.value)}
            aria-invalid={invalidDate}
            aria-describedby={invalidDate ? "explore-date-error" : undefined}
          />
          {invalidDate && (
            <span
              id="explore-date-error"
              role="status"
              className="mt-1 block text-xs text-rose-600 dark:text-rose-400"
            >
              Introduce una fecha válida en formato DD/MM/AAAA.
            </span>
          )}
        </label>
        <label className="min-w-0 text-sm font-semibold">
          Hasta (DD/MM/AAAA)
          <input
            className={`${field} mt-1`}
            value={endText}
            maxLength={10}
            placeholder="DD/MM/AAAA"
            onChange={(e) => setEndText(e.target.value)}
            aria-invalid={invalidRange}
          />
        </label>
        <label className="min-w-0 text-sm font-semibold">
          Ordenar
          <select
            className={`${field} mt-1`}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="date_asc">Fecha ascendente</option>
            <option value="date_desc">Fecha descendente</option>
            <option value="title_asc">Título A–Z</option>
          </select>
        </label>
        <label className="min-w-0 text-sm font-semibold">
          Visibilidad
          <select
            className={`${field} mt-1`}
            value={visibility}
            onChange={(e) =>
              setVisibility(e.target.value as Visibility | "ALL")
            }
          >
            <option value="ALL">Todas las que puedo ver</option>
            <option value="PUBLIC">Públicos</option>
            <option value="SHARED">Amigos</option>
            <option value="PRIVATE">Invitaciones</option>
          </select>
        </label>
        <button
          type="button"
          className="text-sm text-violet-600 underline dark:text-violet-300"
          onClick={() => {
            setSearch("");
            setCategory("Todos");
            setDateText("");
            setEndText("");
            setSort("date_asc");
            setVisibility("ALL");
          }}
        >
          Limpiar filtros
        </button>
      </section>
      {!features.advancedSearch && (
        <p className="text-xs text-amber-700 dark:text-amber-300">
          Búsqueda local: falta activar la API paginada.
        </p>
      )}
      {invalidDate || invalidRange ? (
        <p role="alert">Comprueba el rango de fechas.</p>
      ) : eventLoading ? (
        <Spinner />
      ) : eventError ? (
        <p role="alert">{eventError}</p>
      ) : (
        <>
          <p role="status">{count} eventos encontrados</p>
          {displayed.length ? (
            <div className="event-grid gap-4">
              {displayed.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onClick={() => openEvent(event.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState message="No hay eventos que coincidan con tu búsqueda." />
          )}
          <nav
            aria-label="Paginación"
            className="flex flex-wrap items-center gap-3"
          >
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Anterior
            </Button>
            <span>
              Página {page} de {pages}
            </span>
            <Button
              variant="secondary"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Siguiente
            </Button>
          </nav>
        </>
      )}
      <section className={`${surface} mt-8 p-5`}>
        <h2 className="mb-3 text-xl font-bold">Buscar personas</h2>
        <form className="flex flex-wrap gap-2" onSubmit={findUsers}>
          <input
            aria-label="Nombre de usuario o persona"
            className={`${field} max-w-sm`}
            minLength={2}
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="Nombre o username…"
          />
          <button
            className={primary}
            disabled={searching || userQuery.trim().length < 2}
          >
            {searching ? "Buscando…" : "Buscar"}
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-3 text-sm text-rose-600">
            {error}
          </p>
        )}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((u) => (
            <Link
              key={u.id}
              to={`/profile/${encodeURIComponent(u.id)}`}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-violet-500 dark:border-slate-700"
            >
              <Avatar name={u.displayName} imageUrl={u.avatarUrl} />
              <span className="min-w-0 break-words">
                <strong className="block text-sm">{u.displayName}</strong>
                <small className="text-slate-500">@{u.username}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
