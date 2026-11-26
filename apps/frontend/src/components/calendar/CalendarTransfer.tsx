import { useState } from "react";
import { useApp } from "../../app/AppProvider";
import { features } from "../../config/features";
import { modulesApi, download, type Format } from "../../services/modules";
import { Button, Card, Field, Select, Input, Notice } from "../ui/Controls";
import { useConfirm } from "../../app/ConfirmProvider";
export function CalendarTransfer() {
  const ask = useConfirm();
  const { events, reloadEvents } = useApp();
  const [format, setFormat] = useState<Format>("json");
  const [file, setFile] = useState<File | null>(null);
  const [ids, setIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Operación fallida");
    } finally {
      setBusy(false);
    }
  }
  if (!features.transferApi) return null;
  return (
    <Card className="space-y-3">
      <h2 className="font-bold">Importar y exportar calendario</h2>
      <Field label="Formato">
        <Select
          value={format}
          onChange={(e) => {
            setFormat(e.target.value as Format);
            setFile(null);
          }}
        >
          <option value="json">JSON</option>
          <option value="csv">CSV</option>
          <option value="ics">iCal</option>
        </Select>
      </Field>
      <Button
        disabled={busy}
        onClick={() =>
          void run(() =>
            download(`/events/export?format=${format}`, `planly.${format}`),
          )
        }
      >
        Exportar
      </Button>
      <Field label="Archivo para importar (máximo 2 MB)">
        <Input
          key={format}
          type="file"
          accept={`.${format}`}
          onChange={(e) => {
            const selected = e.target.files?.[0];
            if (
              selected &&
              (!selected.name.toLowerCase().endsWith(`.${format}`) ||
                selected.size > 2_000_000)
            ) {
              setError("Formato o tamaño no válido");
              setFile(null);
            } else {
              setError("");
              setFile(selected ?? null);
            }
          }}
        />
      </Field>
      <Button
        disabled={busy || !file}
        onClick={() => {
          if (file)
            void run(async () => {
              const result = await modulesApi.importEvents(file, format);
              await reloadEvents();
              setInfo(`${result.imported} eventos importados`);
              setError(result.errors?.join("; ") ?? "");
            });
        }}
      >
        Importar
      </Button>
      <details>
        <summary>Borrar eventos propios en bloque</summary>
        {events
          .filter((e) => e.owned)
          .map((e) => (
            <label key={e.id} className="block">
              <input
                type="checkbox"
                checked={ids.includes(e.id)}
                onChange={(v) =>
                  setIds((old) =>
                    v.target.checked
                      ? [...old, e.id]
                      : old.filter((id) => id !== e.id),
                  )
                }
              />{" "}
              {e.title}
            </label>
          ))}
        <Button
          variant="danger"
          disabled={busy || !ids.length}
          onClick={async() => {
            if (
              await ask({
                title: `¿Borrar ${ids.length} eventos?`,
                message: "Esta acción no se puede deshacer.",
                confirmLabel: "Borrar",
                danger: true,
              })
            )
              void run(async () => {
                await modulesApi.deleteEvents(ids);
                setIds([]);
                await reloadEvents();
                setInfo("Eventos eliminados");
              });
          }}
        >
          Eliminar seleccionados
        </Button>
      </details>
      {info && <Notice>{info}</Notice>}
      {error && <Notice error>{error}</Notice>}
    </Card>
  );
}
