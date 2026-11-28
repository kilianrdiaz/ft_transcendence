import { AvatarPicker } from "../components/profile/AvatarPicker";
import { DataPanel } from "../components/profile/DataPanel";
import { useToast } from "../app/ToastProvider";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../app/AuthProvider";
import { useApp } from "../app/AppProvider";
import { Avatar } from "../components/ui/Avatar";
import { PageHeading } from "../components/ui/PageHeading";
import { TwoFactorPanel } from "../components/profile/TwoFactorPanel";
import { danger, field, primary, surface } from "../components/ui/styles";
import { useConfirm } from "../app/ConfirmProvider";
export function ProfilePage() {
  const toast = useToast();
  const { user, updateProfile, logout } = useAuth();
  const ask = useConfirm();
  const { reloadEvents } = useApp();
  const [name, setName] = useState(user?.displayName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatar, setAvatar] = useState<string | undefined>(
    user?.avatarUrl ?? undefined
  );
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  useEffect(() => {
    setName(user?.displayName ?? "");
    setBio(user?.bio ?? "");
    setAvatar(user?.avatarUrl ?? undefined);
  }, [user?.id]);
  if (!user) return null;
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || busy || avatarBusy) return;
    setBusy(true);
    setNotice("");
    try {
      await updateProfile({
        displayName: name.trim(),
        bio: bio.trim(),
        avatarUrl: avatar ?? null,
      });
      await reloadEvents();
      setNotice("Perfil guardado correctamente.");
      toast("Perfil guardado");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "No se pudo guardar el perfil",
        true
      );
      setNotice(
        err instanceof Error ? err.message : "No se pudo guardar el perfil"
      );
    } finally {
      setBusy(false);
    }
  }
  async function confirmLogout() {
    const ok = await ask({
      title: "¿Cerrar sesión?",
      confirmLabel: "Cerrar sesión",
    });
    if (!ok) return;
    try {
      await logout();
    } catch (e) {
      toast(e instanceof Error ? e.message : "No se pudo cerrar sesión", true);
    }
  }
  return (
    <>
      <PageHeading
        title="Mi perfil"
        description="Personaliza cómo te ven tus amigos y protege tu cuenta."
      />
      <section className="grid min-w-0 items-start gap-5 xl:grid-cols-[220px_minmax(0,1fr)]">
        <aside
          className={`${surface} flex min-w-0 flex-col items-center gap-3 p-6 text-center`}
        >
          <div className="grid size-36 place-items-center overflow-hidden rounded-full bg-violet-100 dark:bg-violet-950">
            {avatar ? (
              <img
                src={avatar}
                alt="Vista previa del perfil"
                className="h-full w-full object-cover"
              />
            ) : (
              <Avatar name={name || user.displayName} size="large" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="break-words text-xl font-extrabold">
              {name || user.displayName}
            </h2>
            <p className="break-all text-sm text-slate-500 dark:text-slate-400">
              @{user.username}
            </p>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Así te verán tus amigos en Planly.
          </p>
        </aside>
        <div className="grid min-w-0 gap-5">
          <form
            onSubmit={(e) => void save(e)}
            className={`${surface} grid min-w-0 gap-5 p-4 sm:p-7`}
          >
            <AvatarPicker
              value={avatar}
              onChange={(v) => {
                setAvatar(v);
                setNotice("");
              }}
              onBusy={setAvatarBusy}
            />
            <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
              Nombre visible
              <input
                className={field}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNotice("");
                }}
                minLength={2}
                maxLength={70}
                required
              />
            </label>
            <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
              Biografía
              <textarea
                className={`${field} min-h-28 resize-y`}
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                  setNotice("");
                }}
                maxLength={200}
                placeholder="Cuéntanos algo sobre ti..."
              />
            </label>
            <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
              Correo electrónico
              <input
                className={`${field} opacity-65`}
                disabled
                value={user.email ?? ""}
              />
            </label>
            <p className="text-xs text-slate-500">
              Los cambios se guardan en PostgreSQL. Tu biografía y avatar son
              visibles para otros usuarios.
            </p>
            {notice && (
              <p
                role="status"
                className="text-sm font-semibold text-emerald-600 dark:text-emerald-400"
              >
                {notice}
              </p>
            )}
            <button
              disabled={busy || avatarBusy}
              className={`${primary} justify-self-start`}
              type="submit"
            >
              {busy ? "Guardando…" : "Guardar perfil"}
            </button>
          </form>
          <TwoFactorPanel />
          <DataPanel />
          <button
            type="button"
            className={`${danger} justify-self-start`}
            onClick={() => void confirmLogout()}
          >
            Cerrar sesión
          </button>
        </div>
      </section>
    </>
  );
}
