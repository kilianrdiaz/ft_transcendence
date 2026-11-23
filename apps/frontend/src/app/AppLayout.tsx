import { LogoutDialog } from "../components/layout/LogoutDialog";
import { useCallback, useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";
import { Link, Outlet } from "react-router-dom";
import { useApp } from "./AppProvider";
import { Header } from "../components/layout/Header";
import { Sidebar, MobileMenu } from "../components/layout/Sidebar";
import { EventDetailsDialog } from "../components/events/EventDetailsDialog";
import { EventFormDialog } from "../components/events/EventFormDialog";
export function AppLayout() {
  const { t } = useLocale();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const askLogout = () => setLogoutOpen(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const { eventsError, eventsLoading, reloadEvents } = useApp();
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 lg:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3 focus:text-slate-900"
      >
        Saltar al contenido
      </a>
      <Sidebar onLogout={askLogout} />
      <MobileMenu open={menuOpen} close={closeMenu} onLogout={askLogout} />
      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
        <Header
          onMenu={() => setMenuOpen(true)}
          menuOpen={menuOpen}
          onLogout={askLogout}
        />
        <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 px-3 py-5 sm:px-5 lg:px-7">
          {eventsLoading && (
            <p role="status" className="text-sm text-slate-500">
              Sincronizando calendario…
            </p>
          )}
          {eventsError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200"
            >
              <span>No se pudo cargar el calendario: {eventsError}</span>
              <button
                type="button"
                onClick={() => void reloadEvents()}
                className="font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          )}
          <Outlet />
          <footer className="mt-8 border-t border-slate-200 pt-4 text-center text-xs text-slate-500 dark:border-slate-700">
            <Link to="/privacy" className="underline">
              {t("privacy")}
            </Link>
            <span className="mx-3">·</span>
            <Link to="/terms" className="underline">
              {t("terms")}
            </Link>{" "}
            ·{" "}
            <Link className="underline" to="/status">
              {t("status")}
            </Link>
          </footer>
        </div>
      </main>
      <LogoutDialog open={logoutOpen} close={() => setLogoutOpen(false)} />
      <EventDetailsDialog />
      <EventFormDialog />
    </div>
  );
}
