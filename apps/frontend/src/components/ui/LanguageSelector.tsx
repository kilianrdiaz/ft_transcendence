import { useLocale, type Locale } from "../../i18n/LocaleProvider";
import { features } from "../../config/features";
export function LanguageSelector() {
  const { locale, setLocale, t } = useLocale();
  if (!features.i18nPreview) return null;
  return (
    <label className="text-xs">
      <span className="sr-only">{t("language")} (traducción parcial)</span>
      <select
        className="max-w-24 rounded-lg border p-1.5 dark:bg-slate-800"
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
      >
        <option value="es">Español</option>
        <option value="en">English</option>
        <option value="ca">Català</option>
      </select>
    </label>
  );
}
