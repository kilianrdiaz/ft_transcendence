import { useState } from "react";
import { useApp } from "../../app/AppProvider";
import { useToast } from "../../app/ToastProvider";
import { useConfirm } from "../../app/ConfirmProvider";
import { modulesApi, download, type Format } from "../../services/modules";
import { Button, Input, Notice, Select } from "../ui/Controls";
import { Modal } from "../ui/Modal";
import { danger, muted } from "../ui/styles";

const MAX_FILE = 2_000_000;

/** Export, import (JSON) and bulk delete of the user's own personal events. */
export function CalendarTransfer({ onClose }: { onClose: () => void }) {
  const { events, reloadEvents } = useApp();
  const toast = useToast();
  const ask = useConfirm();
  const [format, setFormat] = useState<Format>("json");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [inputKey, setInputKey] = useState(0);
  // Same rule as the backend: only own events that are not group events
  const own = events.filter((e) => e.owned && !e.group);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    try {
      await work();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Operación fallida", true);
    } finally {
      setBusy(false);
    }
  }

  const exportEvents = () =>
    run(async () => {
      await download(`/events/export?format=${format}`, `planly.${format}`);
      toast("Eventos exportados");
    });

  const importEvents = () =>
    file &&
    run(async () => {
      const result = await modulesApi.importEvents(file, "json");
      await reloadEvents();
      setFile(null);
      setInputKey((k) => k + 1);
      setErrors(result.errors ?? []);
      toast(
        `${result.imported} eventos importados`,
        result.imported === 0 && (result.errors?.length ?? 0) > 0,
      );
    });

  async function deleteSelected() {
    const ok = await ask({
      title: `¿Eliminar ${ids.length} eventos?`,
      message: "Esta acción no se puede deshacer.",
      confirmLabel: "Eliminar",
      danger: true,
    });
    if (!ok) return;
    await run(async () => {
      await modulesApi.deleteEvents(ids);
      setIds([]);
      await reloadEvents();
      toast("Eventos eliminados");
    });
  }

  return (
    <Modal title="Importar y exportar" onClose={onClose} busy={busy}>
      <div className="grid gap-6">
        <section className="grid gap-2">
          <h3 className="font-bold">Exportar</h3>
          <p className={muted}>
            Descarga los eventos que has creado tú (no incluye los de grupo).
          </p>
          <div className="flex gap-2">
            <Select
              aria-label="Formato de exportación"
              value={format}
              onChange={(e) => setFormat(e.target.value as Format)}
            >
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
              <option value="ics">iCal</option>
            </Select>
            <Button disabled={busy} onClick={() => void exportEvents()}>
              Exportar
            </Button>
          </div>
        </section>

        <section className="grid gap-2">
          <h3 className="font-bold">Importar</h3>
          <p className={muted}>
            Archivo JSON exportado desde Planly (máximo 2 MB y 200 eventos).
          </p>
          <Input
            key={inputKey}
            type="file"
            accept=".json,application/json"
            aria-label="Archivo JSON para importar"
            onChange={(e) => {
              const selected = e.target.files?.[0] ?? null;
              setErrors([]);
              if (
                selected &&
                (!selected.name.toLowerCase().endsWith(".json") ||
                  selected.size > MAX_FILE)
              ) {
                toast("Elige un archivo .json de 2 MB como máximo", true);
                setFile(null);
                setInputKey((k) => k + 1);
              } else {
                setFile(selected);
              }
            }}
          />
          <Button
            disabled={busy || !file}
            onClick={() => void importEvents()}
          >
            Importar
          </Button>
          {errors.length > 0 && (
            <Notice error>
              <span className="block max-h-32 overflow-y-auto">
                {errors.map((e) => (
                  <span key={e} className="block">
                    {e}
                  </span>
                ))}
              </span>
            </Notice>
          )}
        </section>

        <section className="grid gap-2">
          <h3 className="font-bold">Borrar en bloque</h3>
          {own.length === 0 ? (
            <p className={muted}>No tienes eventos propios.</p>
          ) : (
            <>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  className="size-4 accent-violet-600"
                  checked={ids.length === own.length}
                  onChange={(e) =>
                    setIds(e.target.checked ? own.map((ev) => ev.id) : [])
                  }
                />
                Seleccionar todos
              </label>
              <div className="grid max-h-48 gap-1 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-700">
                {own.map((ev) => (
                  <label
                    key={ev.id}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      className="size-4 accent-violet-600"
                      checked={ids.includes(ev.id)}
                      onChange={(e) =>
                        setIds((old) =>
                          e.target.checked
                            ? [...old, ev.id]
                            : old.filter((id) => id !== ev.id),
                        )
                      }
                    />
                    <span className="min-w-0 truncate">{ev.title}</span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                className={danger}
                disabled={busy || !ids.length}
                onClick={() => void deleteSelected()}
              >
                Eliminar seleccionados{ids.length ? ` (${ids.length})` : ""}
              </button>
            </>
          )}
        </section>
      </div>
    </Modal>
  );
}