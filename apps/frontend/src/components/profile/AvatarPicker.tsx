import { useState } from "react";
import {
  avatarBases,
  avatarFrames,
  avatarBadges,
  avatarMarkup,
  avatarPng,
  preset,
  type AvatarConfig,
} from "../../data/avatars";
import { ImagePicker } from "../ui/ImagePicker";
import { primary, secondary } from "../ui/styles";

const groups = [
  "Todos",
  "Animales",
  "Gaming",
  "Espacio",
  "Naturaleza",
  "Otros",
];

const modes = [
  ["photo", "Subir foto"],
  ["gallery", "Elegir avatar"],
  ["custom", "Personalizar"],
] as const;

const sections = [
  ["base", "Personaje"],
  ["frame", "Marco"],
  ["badge", "Insignia"],
] as const;

type Mode = (typeof modes)[number][0];
type Section = (typeof sections)[number][0];

const choice =
  "relative min-w-0 rounded-xl border border-slate-200 p-1 transition hover:border-violet-400 aria-pressed:border-violet-600 aria-pressed:ring-2 aria-pressed:ring-violet-500 dark:border-slate-700";
function Preview({
  config,
  className = "w-full",
}: {
  config: AvatarConfig;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={`block aspect-square rounded-full ${className}`}
      viewBox="0 0 184 184"
      dangerouslySetInnerHTML={{ __html: avatarMarkup(config) }}
    />
  );
}

export function AvatarPicker({
  value,
  onChange,
  onBusy,
}: {
  value?: string;
  onChange: (value: string | undefined) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [mode, setMode] = useState<Mode>("gallery"),
    [group, setGroup] = useState("Todos"),
    [config, setConfig] = useState<AvatarConfig>(() => preset(0)),
    [section, setSection] = useState<Section>("base");
  const [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [error, setError] = useState("");
  const patch = (change: Partial<AvatarConfig>) => {
    setConfig((old) => ({ ...old, ...change }));
    setNotice("");
    setError("");
  };

  async function apply() {
    setBusy(true);
    onBusy(true);
    setError("");
    try {
      onChange(await avatarPng(config));
      setNotice("Avatar aplicado. Pulsa Guardar perfil para conservarlo.");
    } catch {
      setError("No se pudo preparar el avatar. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }

  function random() {
    setConfig({
      base: Math.floor(Math.random() * avatarBases.length),
      frame: avatarFrames[Math.floor(Math.random() * avatarFrames.length)],
      badge: Math.floor(Math.random() * avatarBadges.length),
    });
    setNotice("");
    setError("");
  }
  
  const gallery = (custom = false) => (
    <div className="grid grid-cols-3 gap-2 min-[480px]:grid-cols-4 xl:grid-cols-6">
      {avatarBases.map((base, i) =>
        custom || group === "Todos" || base.group === group ? (
          <button
            type="button"
            disabled={busy}
            key={base.id}
            title={base.label}
            aria-label={base.label}
            aria-pressed={config.base === i}
            onClick={() =>
              custom
                ? patch({ base: i })
                : (setConfig(preset(i)), setNotice(""), setError(""))
            }
            className={`${choice} aspect-square rounded-full`}
          >
            <img
              src={base.src}
              alt=""
              className="block aspect-square w-full rounded-full"
            />
            {config.base === i && (
              <span
                aria-hidden="true"
                className="absolute right-0 top-0 grid size-5 place-items-center rounded-full bg-violet-600 text-xs text-white"
              >
                ✓
              </span>
            )}
          </button>
        ) : null
      )}
    </div>
  );
  return (
    <section
      aria-label="Foto o avatar de perfil"
      className="min-w-0 space-y-4 rounded-2xl border border-slate-200 p-3 sm:p-5 dark:border-slate-700"
    >
      <div>
        <h3 className="text-lg font-extrabold">Foto o avatar de perfil</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Elige cómo quieres mostrarte en Planly.
        </p>
      </div>
      <div
        role="group"
        aria-label="Modo de avatar"
        className="grid grid-cols-1 gap-1 rounded-xl bg-slate-100 p-1 min-[480px]:grid-cols-3 dark:bg-slate-800"
      >
        {modes.map(([id, label]) => (
          <button
            key={id}
            type="button"
            disabled={busy}
            aria-pressed={mode === id}
            onClick={() => {
              setMode(id);
              setNotice("");
              setError("");
            }}
            className="rounded-lg px-2 py-2 text-sm font-semibold aria-pressed:bg-violet-200 aria-pressed:text-violet-900 dark:aria-pressed:bg-violet-900 dark:aria-pressed:text-violet-100"
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "photo" ? (
        <ImagePicker
          aspect="square"
          label="Subir foto de perfil"
          value={value}
          onChange={(v) => {
            onChange(v);
            setNotice("Pulsa Guardar perfil para conservar el cambio.");
          }}
        />
      ) : (
        <>
          {mode === "gallery" && (
            <>
              <div
                className="flex flex-wrap gap-2"
                aria-label="Categorías de avatares"
              >
                {groups.map((g) => (
                  <button
                    type="button"
                    key={g}
                    disabled={busy}
                    aria-pressed={group === g}
                    onClick={() => setGroup(g)}
                    className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold aria-pressed:border-violet-600 aria-pressed:bg-violet-600 aria-pressed:text-white dark:border-slate-700"
                  >
                    {g}
                  </button>
                ))}
              </div>
              {gallery()}
            </>
          )}
          {mode === "custom" && (
            <>
              <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl bg-violet-50 p-4 dark:bg-slate-800">
                <Preview config={config} className="size-36 sm:size-44" />
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={random}
                    className={secondary}
                  >
                    ⚄ Aleatorio
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setConfig(preset(config.base));
                      setNotice("");
                      setError("");
                    }}
                    className={secondary}
                  >
                    Restablecer
                  </button>
                </div>
              </div>
              <div
                className="grid grid-cols-3 gap-1"
                role="group"
                aria-label="Opciones de personalización"
              >
                {sections.map(([id, label]) => (
                  <button
                    type="button"
                    key={id}
                    disabled={busy}
                    onClick={() => setSection(id)}
                    aria-pressed={section === id}
                    className="rounded-xl border border-slate-200 px-2 py-2 text-xs font-semibold aria-pressed:border-violet-500 aria-pressed:bg-violet-100 aria-pressed:text-violet-800 dark:border-slate-700 dark:aria-pressed:bg-violet-900 dark:aria-pressed:text-violet-100"
                  >
                    {label}
                  </button>
                ))}
              </div>
              {section === "base" ? (
                gallery(true)
              ) : section === "frame" ? (
                <div
                  className="flex flex-wrap gap-3"
                  role="group"
                  aria-label="Color del marco"
                >
                  {avatarFrames.map((c, i) => (
                    <button
                      type="button"
                      key={c}
                      disabled={busy}
                      title={i === 0 ? "Sin marco" : `Marco ${i}`}
                      aria-label={i === 0 ? "Sin marco" : `Marco ${i}: ${c}`}
                      aria-pressed={config.frame === c}
                      onClick={() => patch({ frame: c })}
                      className="size-10 rounded-full border-2 border-slate-400 aria-pressed:ring-2 aria-pressed:ring-violet-600 aria-pressed:ring-offset-2"
                      style={{
                        backgroundColor: c === "none" ? "transparent" : c,
                      }}
                    >
                      {i === 0 ? "×" : ""}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 min-[480px]:grid-cols-5">
                  {avatarBadges.map((label, i) => (
                    <button
                      type="button"
                      key={label}
                      title={label}
                      aria-label={label}
                      disabled={busy}
                      aria-pressed={config.badge === i}
                      onClick={() => patch({ badge: i })}
                      className={choice}
                    >
                      <Preview config={{ ...config, badge: i }} />
                      <span className="block text-center text-[10px]">
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {mode === "gallery" && (
                <Preview config={config} className="size-12" />
              )}
              <span className="text-sm font-semibold">
                {avatarBases[config.base].label}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {mode === "gallery" && (
                <button
                  type="button"
                  className={secondary}
                  disabled={busy}
                  onClick={() => setMode("custom")}
                >
                  Personalizar
                </button>
              )}
              <button
                type="button"
                className={primary}
                disabled={busy}
                onClick={() => void apply()}
              >
                {busy ? "Preparando…" : "Usar avatar"}
              </button>
            </div>
          </div>
        </>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
        <button
          type="button"
          disabled={busy}
          className="text-xs font-semibold text-violet-700 underline dark:text-violet-300"
          onClick={() => {
            onChange(undefined);
            setNotice("Se usarán las iniciales al guardar el perfil.");
          }}
        >
          Usar iniciales
        </button>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Los cambios se guardan con el perfil.
        </p>
      </div>
      {notice && (
        <p
          role="status"
          className="text-sm text-emerald-700 dark:text-emerald-300"
        >
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
    </section>
  );
}
