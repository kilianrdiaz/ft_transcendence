import { useLocale, type Translation } from "../../i18n/LocaleProvider";
import { features } from "../../config/features";
import { NavLink, useLocation } from "react-router-dom";
import { useApp } from "../../app/AppProvider";
import { useAuth } from "../../app/AuthProvider";
import { useChat } from "../../app/ChatProvider";
import { Avatar } from "../ui/Avatar";
import { Icon, type IconName } from "../ui/Icon";
import { LanguageSelector } from "../ui/LanguageSelector";
import { useEffect, useRef } from "react";
const navigation: {
  to: string;
  name: Translation;
  icon: IconName;
  end?: boolean;
}[] = [
  { to: "/home", name: "home", icon: "home", end: true },
  { to: "/calendar", name: "calendar", icon: "calendar" },
  { to: "/explore", name: "explore", icon: "compass" },
  { to: "/my-events", name: "myEvents", icon: "events" },
  { to: "/friends", name: "friends", icon: "users" },
  { to: "/messages", name: "messages", icon: "mail" },
  { to: "/profile", name: "profile", icon: "user" },
  ...(features.groupsApi
    ? [{ to: "/groups", name: "groups" as const, icon: "users" as const }]
    : []),
  ...(features.availabilityApi
    ? [
        {
          to: "/availability",
          name: "availability" as const,
          icon: "clock" as const,
        },
      ]
    : []),
];
function Content({
  close,
  onLogout,
}: {
  close?: () => void;
  onLogout: () => void;
}) {
  const { theme, toggleTheme } = useApp();
  const { t } = useLocale();
  const { user } = useAuth();
  const { unread } = useChat();
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-2 px-3">
        <NavLink
          to="/home"
          end
          onClick={close}
          aria-label="Planly, ir a Inicio"
          className="flex items-center gap-2 text-xl font-extrabold"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-violet-600">
            <Icon name="sparkle" />
          </span>
          Planly
        </NavLink>
        {close && (
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar menú"
            className="p-2"
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      <nav className="grid gap-1" aria-label={t("nav")}>
        {navigation.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={close}
            className={({ isActive }) =>
              `flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${isActive ? "bg-violet-600 text-white" : "text-slate-300 hover:bg-slate-800"}`
            }
          >
            <Icon name={n.icon} className="shrink-0" />
            <span className="flex-1">{t(n.name)}</span>
            {n.to === "/messages" && unread > 0 && (
              <span className="rounded-full bg-rose-600 px-2 text-xs text-white">
                {unread > 99 ? "99+" : unread}
              </span>
            )}
          </NavLink>
        ))}
        <NavLink
          to="/notifications"
          onClick={close}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${isActive ? "bg-violet-600" : "text-slate-300 hover:bg-slate-800"}`
          }
        >
          <Icon name="bell" />
          Notificaciones
        </NavLink>
      </nav>
      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300"
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} />
          {t(theme === "dark" ? "light" : "dark")}
        </button>
        <div className="px-3 lg:hidden">
          <LanguageSelector />
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-slate-700 px-2 pt-4">
          <Avatar
            name={user?.displayName ?? "Invitado"}
            imageUrl={user?.avatarUrl}
          />
          <div className="min-w-0 flex-1 text-sm">
            <strong className="block truncate">{user?.displayName}</strong>
            <button
              className="text-xs text-slate-300 underline"
              type="button"
              onClick={() => {
                close?.();
                onLogout();
              }}
            >
              {t("logout")}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
export function Sidebar({ onLogout }: { onLogout: () => void }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto bg-slate-900 px-3 py-5 text-white lg:flex">
      <Content onLogout={onLogout} />
    </aside>
  );
}
export function MobileMenu({
  open,
  close,
  onLogout,
}: {
  open: boolean;
  close: () => void;
  onLogout: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const location = useLocation();
  useEffect(() => {
    close();
  }, [location.pathname]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const media = window.matchMedia("(min-width: 1024px)");
    const resize = () => {
      if (media.matches) close();
    };
    media.addEventListener("change", resize);
    return () => {
      document.body.style.overflow = overflow;
      media.removeEventListener("change", resize);
    };
  }, [open, close]);
  return (
    <dialog
      id="mobile-navigation"
      ref={ref}
      aria-label="Menú principal"
      className="mobile-drawer text-white"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <div className="flex min-h-full flex-col p-4">
        <Content close={close} onLogout={onLogout} />
      </div>
    </dialog>
  );
}
