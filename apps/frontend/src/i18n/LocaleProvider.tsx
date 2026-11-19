import { features } from "../config/features";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
const navigation = {
  es: {
    home: "Inicio",
    calendar: "Calendario",
    explore: "Explorar",
    myEvents: "Mis eventos",
    friends: "Amigos",
    messages: "Mensajes",
    profile: "Perfil",
    groups: "Grupos",
    availability: "Buscar hueco",
    language: "Idioma",
    light: "Modo claro",
    dark: "Modo oscuro",
    logout: "Salir",
    login: "Entrar",
    search: "Buscar eventos o lugares…",
    nav: "Navegación principal",
    privacy: "Privacidad",
    terms: "Términos de servicio",
    status: "Estado del sistema",
  },
  en: {
    home: "Home",
    calendar: "Calendar",
    explore: "Explore",
    myEvents: "My events",
    friends: "Friends",
    messages: "Messages",
    profile: "Profile",
    groups: "Groups",
    availability: "Find a time",
    language: "Language",
    light: "Light mode",
    dark: "Dark mode",
    logout: "Sign out",
    login: "Sign in",
    search: "Search events or places…",
    nav: "Main navigation",
    privacy: "Privacy",
    terms: "Terms of service",
    status: "System status",
  },
  ca: {
    home: "Inici",
    calendar: "Calendari",
    explore: "Explora",
    myEvents: "Els meus esdeveniments",
    friends: "Amics",
    messages: "Missatges",
    profile: "Perfil",
    groups: "Grups",
    availability: "Busca una franja",
    language: "Idioma",
    light: "Mode clar",
    dark: "Mode fosc",
    logout: "Surt",
    login: "Entra",
    search: "Cerca esdeveniments o llocs…",
    nav: "Navegació principal",
    privacy: "Privadesa",
    terms: "Condicions del servei",
    status: "Estat del sistema",
  },
} as const;
export type Locale = keyof typeof navigation;
export type Translation = keyof typeof navigation.es;
const Context = createContext<{
  locale: Locale;
  setLocale: (value: Locale) => void;
  t: (key: Translation) => string;
}>({ locale: "es", setLocale: () => {}, t: (key) => navigation.es[key] });
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    if (!features.i18nPreview) return "es";
    const stored = localStorage.getItem("planly-locale");
    return stored === "en" || stored === "ca" ? stored : "es";
  });
  useEffect(() => {
    localStorage.setItem("planly-locale", locale);
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <Context.Provider
      value={{ locale, setLocale, t: (key) => navigation[locale][key] }}
    >
      {children}
    </Context.Provider>
  );
}
export const useLocale = () => useContext(Context);
