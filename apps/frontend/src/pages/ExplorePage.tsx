import { intersectsDateRange } from "../utils/dates";
import { Button } from "../components/ui/Controls";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../app/AppProvider";
import { categories } from "../data/eventOptions";
import { EventCard } from "../components/events/EventCard";
import { Avatar } from "../components/ui/Avatar";
import { PageHeading } from "../components/ui/PageHeading";
import { EmptyState } from "../components/ui/EmptyState";
import { field, primary, surface, muted } from "../components/ui/styles";
import { friendsApi, type SearchUser } from "../services/friends";
import type { Visibility, EventItem } from "../types";
import { SpanishDateInput } from "../components/ui/SpanishDateInput";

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
  const [date, setDate] = useState("");
  const [end, setEnd] = useState("");
  const invalidRange = !!(date && end && date > end);
  const [visibility, setVisibility] = useState<Visibility | "ALL">("ALL");
  const [sort, setSort] = useState("date_asc");
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const [userQuery, setUserQuery] = useState("");
  const [searched, setSearched] = useState("");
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
      !invalidRange &&
      intersectsDateRange(e, date, end) &&
      `${e.title} ${e.location} ${e.description}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  });

  useEffect(() => {
    setPage(1);
  }, [search, category, date, end, visibility, sort]);

  const byDate = (a: EventItem, b: EventItem) =>
    (a.date + a.time).localeCompare(b.date + b.time);
  const byTitle = (a: EventItem, b: EventItem) =>
    a.title.localeCompare(b.title, "es", { sensitivity: "base" });
  const local = [...filtered].sort((a, b) => {
    if (sort === "title_asc") return byTitle(a, b) || byDate(a, b);
    if (sort === "title_desc") return byTitle(b, a) || byDate(a, b);
    if (sort === "date_desc") return byDate(b, a);
    return byDate(a, b);
  });

  const count = local.length;
  const displayed = local.slice((page - 1) * pageSize, page * pageSize);
  const pages = Math.max(1, Math.ceil(count / pageSize));

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);
  async function findUsers(e: FormEvent) {
    e.preventDefault();
    if (userQuery.trim().length < 2) return;
    setSearching(true);
    setError("");
    try {
      setUsers(await friendsApi.search(userQuery.trim()));
      setSearched(userQuery.trim());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudieron buscar usuarios"
      );
    } finally {
      setSearching(false);
    }
  }

  useEffect(() => {
    if (userQuery.trim().length < 2) setUsers([]);
  }, [userQuery]);
  const hasFilters =
    search !== "" ||
    category !== "Todos" ||
    date !== "" ||
    end !== "" ||
    sort !== "date_asc" ||
    visibility !== "ALL";
    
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
        <div className="min-w-0 text-sm font-semibold">
          <label htmlFor="explore-from">Desde</label>
          <div className="mt-1">
            <SpanishDateInput
              id="explore-from"
              value={date}
              onChange={setDate}
            />
          </div>
        </div>
        <div className="min-w-0 text-sm font-semibold">
          <label htmlFor="explore-to">Hasta</label>
          <div className="mt-1">
            <SpanishDateInput id="explore-to" value={end} onChange={setEnd} />
          </div>
        </div>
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
            <option value="title_desc">Título Z–A</option>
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
        <Button
          className="self-end"
          disabled={!hasFilters}
          onClick={() => {
            setSearch("");
            setCategory("Todos");
            setDate("");
            setEnd("");
            setSort("date_asc");
            setVisibility("ALL");
          }}
        >
          Limpiar filtros
        </Button>
      </section>
      {invalidRange ? (
        <p role="alert">La fecha "Desde" no puede ser posterior a "Hasta".</p>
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
            onChange={(e) => {
              setUserQuery(e.target.value);
              setSearched("");
            }}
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
        {users.length === 0 && !searching && !error && (
          <p className={`mt-3 ${muted}`}>
            {searched
              ? `No se han encontrado usuarios para "${searched}".`
              : "Escribe al menos dos caracteres para buscar usuarios registrados."}
          </p>
        )}
      </section>
    </>
  );
}
