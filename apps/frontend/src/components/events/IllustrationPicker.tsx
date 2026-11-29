import {
  illustrationsFor,
  defaultIllustration,
} from "../../data/eventIllustrations";

export function IllustrationPicker({
  category,
  title,
  color,
  value,
  onChange,
  hasPhoto,
}: {
  category: string;
  title: string;
  color: string;
  value?: number | null;
  onChange: (index: number | null) => void;
  hasPhoto: boolean;
}) {
  const options = illustrationsFor(category);
  const selected = value ?? defaultIllustration(category, title);
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="text-sm font-semibold">Ilustración del evento</legend>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {hasPhoto
          ? "Tu foto tiene prioridad. Si la quitas, se mostrará la ilustración elegida."
          : "Elige una de las tres ilustraciones de esta categoría. Cambia la categoría para ver otras opciones."}
      </p>
      <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-3">
        {options.map((option, index) => (
          <button
            key={option.src}
            type="button"
            aria-pressed={value === index}
            onClick={() => onChange(index)}
            className={`min-w-0 overflow-hidden rounded-xl border text-left ${
              value === index
                ? "border-violet-600 ring-2 ring-violet-500"
                : "border-slate-300 dark:border-slate-700"
            }`}
          >
            <div
              className="relative h-28 w-full overflow-hidden"
              style={{ backgroundColor: color }}
            >
              <img
                src={option.src}
                alt=""
                className="absolute inset-0 block h-full w-full object-contain object-center p-1"
              />
            </div>
            <span className="block break-words p-2 text-xs font-medium">
              {option.label}
              {value === index
                ? " · Elegida"
                : value == null && selected === index
                  ? " · Automática"
                  : ""}
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={value == null}
          onClick={() => onChange(null)}
          className="rounded-lg border px-3 py-2 text-xs aria-pressed:bg-violet-100 aria-pressed:text-violet-800 dark:aria-pressed:bg-violet-900 dark:aria-pressed:text-white"
        >
          Automática
        </button>
        <button
          type="button"
          aria-pressed={value === -1}
          onClick={() => onChange(-1)}
          className="rounded-lg border px-3 py-2 text-xs aria-pressed:bg-violet-100 aria-pressed:text-violet-800 dark:aria-pressed:bg-violet-900 dark:aria-pressed:text-white"
        >
          Sin ilustración
        </button>
      </div>
    </fieldset>
  );
}
