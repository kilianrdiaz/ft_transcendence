import { PlanlyLogo } from "../components/ui/PlanlyLogo";
import { Link } from "react-router-dom";
import { useApp } from "../app/AppProvider";
import { useAuth } from "../app/AuthProvider";
import { EventCard } from "../components/events/EventCard";
import { EmptyState } from "../components/ui/EmptyState";
import { primary, sectionTitle } from "../components/ui/styles";

export function HomePage() {
  const { events, openEvent, openCreate } = useApp();
  const { user } = useAuth();
  const upcoming = events
    .slice()
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 4);
    
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            ¡Hola{user?.displayName ? `, ${user.displayName}` : ""}!
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Aquí tienes tus próximos planes.
          </p>
        </div>
        <button type="button" className={primary} onClick={() => openCreate()}>
          + Crear evento
        </button>
      </div>
      <section className="relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-3xl bg-violet-100 px-5 py-5 text-center text-violet-950 dark:bg-[#261b46] dark:text-violet-50 sm:flex-row sm:gap-8 sm:px-10 sm:text-left">
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -right-10 -z-10 size-64 rounded-full bg-violet-200/70 dark:bg-violet-800/30"
        />
        <div
          aria-hidden="true"
          className="absolute -left-12 -top-16 -z-10 size-48 rounded-full bg-violet-200/60 dark:bg-violet-800/30"
        />
        <PlanlyLogo className="size-28 sm:size-40" />
        <div className="min-w-0">
          <span className="text-xs font-bold tracking-widest text-violet-700 dark:text-violet-300">
            TU CALENDARIO SOCIAL
          </span>
          <h2 className="mt-2 max-w-2xl text-2xl leading-tight font-extrabold tracking-tight sm:text-4xl">
            Organiza, comparte y disfruta de planes juntos.
          </h2>
          <p className="mt-2 text-sm text-violet-900/80 dark:text-violet-200">
            Los mejores planes se viven en compañía.
          </p>
        </div>
      </section>
      <div className="flex items-center justify-between gap-4">
        <h2 className={sectionTitle}>Próximos eventos</h2>
        <Link
          className="text-sm font-bold text-violet-600 hover:underline dark:text-violet-300"
          to="/explore"
        >
          Ver todos →
        </Link>
      </div>
      {upcoming.length ? (
        <div className="event-grid gap-4">
          {upcoming.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={() => openEvent(event.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState message="Todavía no hay planes. ¡Crea el primero!" />
      )}
    </>
  );
}
