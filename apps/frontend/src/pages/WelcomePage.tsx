import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../app/AuthProvider";
import { useApp } from "../app/AppProvider";
import { Icon } from "../components/ui/Icon";
import { PlanlyLogo } from "../components/ui/PlanlyLogo";
import friendsHero from "../assets/hero-friends.webp";

export function WelcomePage() {
  const { user, loading } = useAuth();
  const { theme, toggleTheme } = useApp();
  if (loading)
    return (
      <div className="grid min-h-screen place-items-center">Cargando…</div>
    );

  if (user) return <Navigate to="/home" replace />;
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f4ff] text-slate-900 dark:bg-slate-950 dark:text-white">
      <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-10">
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-extrabold tracking-tight"
        >
          <PlanlyLogo className="size-12" />
          Planly
        </Link>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <button
            type="button"
            aria-label={theme === "dark" ? "Modo claro" : "Modo oscuro"}
            onClick={toggleTheme}
            className="header-icon"
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
          <Link
            to="/login"
            className="rounded-xl border border-violet-300 px-3 py-2 text-sm font-semibold hover:bg-violet-100 dark:hover:bg-slate-800"
          >
            Iniciar sesión
          </Link>
          <Link
            to="/register"
            className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700"
          >
            Crear cuenta
          </Link>
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-4 py-10 sm:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:py-16">
        <div className="min-w-0">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-800 dark:bg-violet-950 dark:text-violet-200">
            <Icon name="calendar" width="16" height="16" /> Tu calendario social
          </span>
          <h1 className="max-w-xl text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-6xl">
            Organiza planes con tus{" "}
            <span className="text-violet-700 dark:text-violet-300">
              personas favoritas.
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Crea eventos, invita a tus amigos, descubre planes y organiza tu
            vida social desde un único calendario.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/20 hover:bg-violet-700"
              to="/register"
            >
              Crear cuenta gratis →
            </Link>
            <Link
              className="rounded-xl border border-violet-300 px-6 py-3.5 text-sm font-bold hover:bg-violet-100 dark:hover:bg-slate-800"
              to="/login"
            >
              Ya tengo cuenta
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-2">
              <Icon name="calendar" />
              Organiza eventos
            </span>
            <span className="flex items-center gap-2">
              <Icon name="users" />
              Invita a tus amigos
            </span>
            <span className="flex items-center gap-2">
              <Icon name="mail" />
              Chatea en directo
            </span>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-violet-100 shadow-xl shadow-violet-950/10 dark:bg-violet-950">
          <img
            src={friendsHero}
            alt="Grupo de amigos organizando sus planes alrededor de un ordenador"
            className="block h-auto w-full object-contain"
            fetchPriority="high"
          />
        </div>
      </main>
      <footer className="border-t border-violet-100 px-6 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Planly · Calendario social ·{" "}
        <Link className="underline" to="/privacy">
          Privacidad
        </Link>{" "}
        ·{" "}
        <Link className="underline" to="/terms">
          Condiciones
        </Link>{" "}
        ·{" "}
        <Link className="underline" to="/status">
          Estado del sistema
        </Link>
      </footer>
    </div>
  );
}
