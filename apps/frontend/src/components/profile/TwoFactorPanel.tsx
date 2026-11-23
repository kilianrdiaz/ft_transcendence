import { useEffect, useState, type FormEvent } from "react";
import { authApi, type TwoFactorSetup } from "../../services/auth";
import { ApiError } from "../../services/http";
import { field, primary, secondary, surface } from "../ui/styles";
import { features } from "../../config/features";
/** Backend B integration: see docs/BACKEND_2FA_NOTIFICATIONS.md for exact contract. */
export function TwoFactorPanel() {
  const [enabled, setEnabled] = useState(false);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    if (!features.twoFactorApi) {
      setAvailable(false);
      setLoading(false);
      return;
    }
    authApi
      .twoFactorStatus()
      .then((result) => {
        if (live) setEnabled(result.enabled);
      })
      .catch((err) => {
        if (live) {
          if (err instanceof ApiError && err.status === 404)
            setAvailable(false);
          else setError(err.message);
        }
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);
  async function start() {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      setSetup(await authApi.twoFactorSetup());
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo iniciar 2FA");
    } finally {
      setBusy(false);
    }
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError("Introduce exactamente seis dígitos.");
      return;
    }
    setBusy(true);
    setError("");
    setInfo("");
    try {
      if (enabled) {
        await authApi.twoFactorDisable(code);
        setEnabled(false);
        setInfo("La verificación en dos pasos está desactivada.");
      } else {
        await authApi.twoFactorEnable(code);
        setEnabled(true);
        setInfo("La verificación en dos pasos está activada.");
      }
      setSetup(null);
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Código incorrecto");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={`${surface} w-full min-w-0 p-4 sm:p-7`}>
      <h2 className="text-xl font-bold">Autenticación en dos pasos (2FA)</h2>
      {loading ? (
        <p role="status" className="mt-2 text-sm">
          Comprobando disponibilidad…
        </p>
      ) : !available ? (
        <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
          Pendiente del backend B: todavía no están disponibles los endpoints
          2FA. La interfaz está preparada y se activará cuando estén
          implementados.
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-slate-500">
            Estado: <strong>{enabled ? "Activada" : "Desactivada"}</strong>.
            Utiliza una aplicación compatible con códigos TOTP.
          </p>
          {!enabled && !setup && (
            <button
              type="button"
              disabled={busy}
              className={`${primary} mt-4`}
              onClick={() => void start()}
            >
              Configurar 2FA
            </button>
          )}
          {setup && (
            <div className="mt-5 space-y-3">
              {setup.qrCodeDataUrl && (
                <img
                  className="h-48 w-48 rounded-lg bg-white p-2"
                  src={setup.qrCodeDataUrl}
                  alt="Código QR para configurar la app de autenticación"
                />
              )}
              <p className="text-sm">
                Escanea el QR con tu aplicación o introduce manualmente la
                clave.
              </p>
              <code className="block break-all rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800">
                {setup.secret}
              </code>
            </div>
          )}
          {(enabled || setup) && (
            <form onSubmit={submit} className="mt-4 max-w-xs space-y-3">
              <label className="block text-sm font-semibold">
                Código de 6 dígitos
                <input
                  className={`${field} mt-1`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  autoComplete="one-time-code"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  required
                />
              </label>
              <button className={enabled ? secondary : primary} disabled={busy}>
                {busy
                  ? "Comprobando…"
                  : enabled
                    ? "Desactivar 2FA"
                    : "Confirmar y activar"}
              </button>
            </form>
          )}
          {info && (
            <p role="status" className="mt-3 text-sm text-emerald-600">
              {info}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-rose-600">
              {error}
            </p>
          )}
        </>
      )}
    </section>
  );
}
