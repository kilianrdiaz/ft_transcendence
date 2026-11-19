import { AvatarPicker } from "../components/profile/AvatarPicker";
import { DataPanel } from "../components/profile/DataPanel";
import { useToast } from "../app/ToastProvider";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../app/AuthProvider";
import { useApp } from "../app/AppProvider";
import { Avatar } from "../components/ui/Avatar";
import { ImagePicker } from "../components/ui/ImagePicker";
import { PageHeading } from "../components/ui/PageHeading";
import { TwoFactorPanel } from "../components/profile/TwoFactorPanel";
import { field, primary, surface } from "../components/ui/styles";
export function ProfilePage() {
  const toast = useToast();
  const { user, updateProfile } = useAuth();
  const { reloadEvents } = useApp();
  const [name, setName] = useState(user?.displayName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatar, setAvatar] = useState(user?.avatarUrl ?? undefined);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setName(user?.displayName ?? "");
    setBio(user?.bio ?? "");
    setAvatar(user?.avatarUrl ?? undefined);
  }, [user?.id]);
  if (!user) return null;
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || busy) return;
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
        true,
      );
      setNotice(
        err instanceof Error ? err.message : "No se pudo guardar el perfil",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        title="Mi perfil"
        description="Personaliza cómo te ven tus amigos y protege tu cuenta."
      />
      <section className={`${surface} mx-auto max-w-3xl p-6 sm:p-9`}>
        <div className="mb-8 flex items-center gap-4">
          <Avatar name={user.displayName} imageUrl={avatar} size="large" />
          <div>
            <h2 className="text-xl font-extrabold">{user.displayName}</h2>
            <p className="text-sm text-slate-500">@{user.username}</p>
          </div>
        </div>
        <form onSubmit={(e) => void save(e)} className="grid gap-5">
          <ImagePicker
            aspect="square"
            label="Foto o avatar de perfil"
            value={avatar}
            onChange={setAvatar}
          />
          <AvatarPicker onChange={setAvatar} />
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
            disabled={busy}
            className={`${primary} justify-self-start`}
            type="submit"
          >
            {busy ? "Guardando…" : "Guardar perfil"}
          </button>
        </form>
      </section>
      <TwoFactorPanel />
      <DataPanel />
    </>
  );
}
