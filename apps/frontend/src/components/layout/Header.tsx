import { useLocale } from "../../i18n/LocaleProvider";
import { LanguageSelector } from "../ui/LanguageSelector";
import { useApp } from "../../app/AppProvider";
import { useAuth } from "../../app/AuthProvider";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Avatar } from "../ui/Avatar";
import { NotificationsBell } from "./NotificationsBell";
import { MessagesBell } from "./MessagesBell";
import { Icon } from "../ui/Icon";
export function Header({
  onMenu,
  menuOpen,
  onLogout,
}: {
  onMenu: () => void;
  menuOpen: boolean;
  onLogout: () => void;
}) {
  const { t } = useLocale();
  const {
    theme,
    toggleTheme,
    search,
    setSearch,
    events,
    openEvent,
    setCategory,
  } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [suggest, setSuggest] = useState(false);
  const matches = search.trim()
    ? events
        .filter(
          (e) =>
            e.visibility !== "PERSONAL" &&
            `${e.title} ${e.location} ${e.description}`
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
        )
        .slice(0, 5)
    : [];
  const submitSearch = () => {
    setSuggest(false);
    setCategory("Todos");
    navigate("/explore");
  };
  return (
    <header className="relative flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
      <Link
        to="/home"
        className="flex items-center gap-2 font-extrabold lg:hidden"
      >
        <span className="grid size-8 place-items-center rounded-xl bg-violet-600 text-white">
          <Icon name="sparkle" />
        </span>
        Planly
      </Link>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch();
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node))
            setSuggest(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setSuggest(false);
        }}
        className="relative order-last flex w-full min-w-0 items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800 lg:order-none lg:flex-1 lg:max-w-md"
      >
        <Icon name="search" className="shrink-0 text-slate-400" />
        <span className="sr-only">{t("search")}</span>
        <input
          className="w-full min-w-0 bg-transparent text-sm outline-none"
          placeholder={t("search")}
          value={search}
          aria-label={t("search")}
          onFocus={() => setSuggest(true)}
          onChange={(e) => {
            setSearch(e.target.value);
            setSuggest(true);
          }}
        />
        <button type="submit" className="text-xs font-semibold text-violet-600">
          Buscar
        </button>
        {suggest && search.trim() && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-xl border bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            {matches.map((e) => (
              <button
                key={e.id}
                type="button"
                className="block w-full rounded p-2 text-left text-sm hover:bg-violet-100 dark:hover:bg-slate-800"
                onClick={() => {
                  setSuggest(false);
                  openEvent(e.id);
                }}
              >
                {e.title} · {e.location}
              </button>
            ))}
            <button
              type="submit"
              className="w-full p-2 text-left text-sm font-semibold text-violet-600"
            >
              Ver todos los resultados
            </button>
          </div>
        )}
      </form>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <span className="hidden lg:inline-flex">
          <LanguageSelector />
        </span>
        <button
          type="button"
          className="header-icon desktop-theme-trigger"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"
          }
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} />
        </button>
        {user ? (
          <>
            <MessagesBell />
            <NotificationsBell />
            <Link
              to="/profile"
              aria-label="Mi perfil"
              className="hidden sm:block"
            >
              <Avatar name={user.displayName} imageUrl={user.avatarUrl} />
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="hidden text-xs text-violet-600 lg:block dark:text-violet-300"
            >
              {t("logout")}
            </button>
          </>
        ) : (
          <Link to="/login">{t("login")}</Link>
        )}
        <button
          type="button"
          className="header-icon mobile-menu-trigger"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label="Abrir menú"
          onClick={onMenu}
        >
          <Icon name="menu" />
        </button>
      </div>
    </header>
  );
}
