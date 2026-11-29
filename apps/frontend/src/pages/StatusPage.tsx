import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getHealth,
  type CheckStatus,
  type HealthReport,
} from "../services/health";
import { muted, secondary, surface } from "../components/ui/styles";

const REFRESH_MS = 15000;

const dot: Record<CheckStatus | "unknown", string> = {
  ok: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-red-500",
  unknown: "bg-slate-400",
};

const overall = {
  ok: {
    label: "Todo funciona correctamente",
    className:
      "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
  },
  degraded: {
    label: "Funcionamiento parcial",
    className:
      "bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200",
  },
  down: {
    label: "Servicio no disponible",
    className: "bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200",
  },
  unreachable: {
    label: "El servidor no responde",
    className: "bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200",
  },
};

function formatUptime(seconds: number) {
  const d = Math.floor(seconds / 86400),
    h = Math.floor((seconds % 86400) / 3600),
    m = Math.floor((seconds % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
}

function Row({
  name,
  status,
  detail,
}: {
  name: string;
  status: CheckStatus | "unknown";
  detail: string;
}) {
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span className="flex items-center gap-3 font-medium">
        <span
          className={`h-3 w-3 shrink-0 rounded-full ${dot[status]}`}
          aria-hidden="true"
        />
        {name}
      </span>
      <span className={muted}>{detail}</span>
    </li>
  );
}

export function StatusPage() {
  const [report, setReport] = useState<HealthReport | null>(null);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setReport(await getHealth());
    setCheckedAt(new Date());
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      void load();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  const state =
    checkedAt === null
      ? null
      : report
        ? overall[report.status]
        : overall.unreachable;
  const { database, storage, backups } = report?.checks ?? {};

  return (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-900 dark:bg-slate-950 dark:text-white sm:p-10">
      <article className={`${surface} mx-auto max-w-2xl space-y-6 p-7 sm:p-10`}>
        <Link
          className="text-sm font-semibold text-violet-600 dark:text-violet-300"
          to="/"
        >
          ← Volver a Planly
        </Link>
        <h1 className="text-3xl font-bold">Estado del servicio</h1>

        <p
          role="status"
          aria-live="polite"
          className={`rounded-xl p-4 font-semibold ${state?.className ?? ""}`}
        >
          {state?.label ?? "Comprobando…"}
        </p>

        {report && database && storage && backups && (
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            <Row
              name="Servidor"
              status="ok"
              detail={`En marcha desde hace ${formatUptime(
                report.uptimeSeconds,
              )}`}
            />
            <Row
              name="Base de datos"
              status={database.status}
              detail={
                database.status === "ok"
                  ? `Responde en ${database.latencyMs} ms`
                  : "No responde"
              }
            />
            <Row
              name="Almacenamiento de archivos"
              status={storage.status}
              detail={storage.status === "ok" ? "Disponible" : "No disponible"}
            />
            <Row
              name="Copias de seguridad"
              status={backups.status}
              detail={
                backups.lastBackupAt
                  ? `Última: ${new Date(backups.lastBackupAt).toLocaleString(
                      "es-ES",
                    )} · ${backups.count} guardadas`
                  : "Ninguna copia encontrada"
              }
            />
          </ul>
        )}

        {checkedAt && !report && (
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {[
              "Servidor",
              "Base de datos",
              "Almacenamiento de archivos",
              "Copias de seguridad",
            ].map((name) => (
              <Row key={name} name={name} status="unknown" detail="Sin datos" />
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={muted}>
            {checkedAt
              ? `Comprobado a las ${checkedAt.toLocaleTimeString("es-ES", {
                  hour: "2-digit",
                  minute: "2-digit",
                })} · se actualiza cada 15 s`
              : ""}
          </p>
          <button
            type="button"
            className={secondary}
            onClick={() => {
              void load();
            }}
          >
            Actualizar
          </button>
        </div>
      </article>
    </main>
  );
}
