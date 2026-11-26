import { useState } from "react";
import { useAuth } from "../../app/AuthProvider";
import { modulesApi, download } from "../../services/modules";
import { features } from "../../config/features";
import { Button, Field, Input, Notice } from "../ui/Controls";
import { surface } from "../ui/styles";
import { useConfirm } from "../../app/ConfirmProvider"; // en pages/: "../app/ConfirmProvider"
export function DataPanel() {
  const ask = useConfirm();
  const { logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [password, setPassword] = useState("");
  async function run(work: () => Promise<void>, message: string) {
    setBusy(true);
    setInfo("");
    setError("");
    try {
      await work();
      setInfo(message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo completar");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={`${surface} w-full min-w-0 space-y-3 p-4 sm:p-7`}>
      <h2 className="text-xl font-bold">Privacidad y datos</h2>
      {!features.gdprApi ? (
        <p>Las operaciones de datos necesitan la API RGPD.</p>
      ) : (
        <>
          <Button
            disabled={busy}
            onClick={() =>
              void run(modulesApi.requestData, "Solicitud registrada")
            }
          >
            Solicitar mis datos
          </Button>{" "}
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() =>
              void run(
                () => download("/users/me/export", "planly-datos.json", "POST"),
                "Descarga preparada",
              )
            }
          >
            Descargar mis datos
          </Button>
          <div>
            <Button
              variant="danger"
              disabled={busy}
              onClick={() => setConfirm(!confirm)}
            >
              Eliminar mi cuenta
            </Button>
          </div>
          {confirm && (
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await ask({
                    title: "¿Eliminar tu cuenta?",
                    message: "Se borrarán definitivamente tu cuenta y todos tus datos.",
                    confirmLabel: "Eliminar cuenta",
                    danger: true,
                  })
                )
                  void run(async () => {
                    await modulesApi.deleteAccount(password);
                    setPassword("");
                    await logout();
                  }, "Cuenta eliminada");
              }}
            >
              <Field label="Confirma tu contraseña">
                <Input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <Button
                variant="danger"
                type="submit"
                disabled={busy || !password}
              >
                Confirmar eliminación
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setConfirm(false);
                  setPassword("");
                }}
              >
                Cancelar
              </Button>
            </form>
          )}
        </>
      )}
      {error && <Notice error>{error}</Notice>}
      {info && <Notice>{info}</Notice>}
    </section>
  );
}
