import { Icon } from "../components/ui/Icon";
import friendsHero from "../assets/hero-friends.webp";
import { Link } from "react-router-dom";
import { useApp } from "../app/AppProvider";
import { EventCard } from "../components/events/EventCard";
import { EmptyState } from "../components/ui/EmptyState";
import { sectionTitle } from "../components/ui/styles";
export function HomePage() {
  const { events, openEvent, openCreate } = useApp();
  const upcoming = events
    .slice()
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 4);
  return (
    <>
      <section className="relative isolate overflow-hidden rounded-3xl bg-slate-950 px-5 py-8 text-white sm:px-12 sm:py-16">
        <img
          src={friendsHero}
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-65"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-slate-950 via-slate-950/75 to-transparent" />
        <span className="text-xs font-bold tracking-[0.24em] text-violet-200">
          TU CALENDARIO SOCIAL
        </span>
        <h1 className="mt-4 max-w-xl text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
          Los mejores planes
          <br />
          se viven en compañía.
        </h1>
        <p className="mt-5 max-w-md text-violet-100">
          Organiza, descubre y comparte experiencias con tus amigos.
        </p>
        <button
          type="button"
          className="mt-7 cursor-pointer rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-800 transition hover:bg-violet-100"
          onClick={() => openCreate()}
        >
          + Crear evento
        </button>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -bottom-28 hidden text-[240px] opacity-10 lg:block"
        >
          <Icon name="sparkle" width="240" height="240" />
        </span>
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
