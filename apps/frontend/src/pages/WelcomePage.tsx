import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../app/AuthProvider";
import { useApp } from "../app/AppProvider";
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
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <img
        src={friendsHero}
        alt="Amigos disfrutando de un plan al atardecer"
        className="absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-linear-to-r from-slate-950/95 via-slate-950/55 to-indigo-950/25" />
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-7 sm:px-10">
        <Link to="/" className="flex items-center gap-3 text-xl font-extrabold">
          <span className="grid size-10 place-items-center rounded-xl bg-violet-600">
            ✦
          </span>
          Planly
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            aria-label={theme === "dark" ? "Modo claro" : "Modo oscuro"}
            onClick={toggleTheme}
            className="rounded-xl border border-white/30 px-3 py-2"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <Link
            to="/login"
            className="rounded-xl px-4 py-2 text-sm font-semibold hover:bg-white/15"
          >
            Iniciar sesión
          </Link>
          <Link
            to="/register"
            className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold hover:bg-violet-500"
          >
            Registrarme
          </Link>
        </div>
      </header>
      <main className="relative z-10 mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-center px-6 pb-20 sm:px-10">
        <span className="mb-4 w-fit rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm backdrop-blur">
          ✦ Tu calendario social
        </span>
        <h1 className="max-w-3xl text-5xl leading-[1.1] font-extrabold tracking-tight sm:text-7xl">
          Los mejores planes
          <br />
          <span className="text-violet-300">son en compañía.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-200">
          Crea eventos, invita a tus amigos, descubre planes y organiza tu vida
          social desde un único calendario.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            className="rounded-xl bg-violet-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-950/40 hover:bg-violet-500"
            to="/register"
          >
            Crear cuenta gratis →
          </Link>
          <Link
            className="rounded-xl border border-white/50 bg-white/10 px-7 py-3.5 text-sm font-bold backdrop-blur hover:bg-white/20"
            to="/login"
          >
            Ya tengo cuenta
          </Link>
        </div>
        <div className="mt-16 flex flex-wrap gap-5 text-sm text-slate-100 sm:gap-9">
          <span>🗓️ Organiza eventos</span>
          <span>💜 Invita a tus amigos</span>
          <span>💬 Chatea en directo</span>
          <span>✨ Vive más planes</span>
        </div>
      </main>
      <footer className="relative z-10 border-t border-white/15 px-6 py-4 text-center text-xs text-slate-300">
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
