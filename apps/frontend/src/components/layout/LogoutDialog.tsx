import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../app/AuthProvider";
import { useToast } from "../../app/ToastProvider";

export function LogoutDialog({
  open,
  close,
}: {
  open: boolean;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { logout } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    else if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby="logout-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      className="m-auto w-[min(90vw,400px)] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/60 dark:bg-slate-900 dark:text-white"
    >
      <h2 id="logout-title" className="text-xl font-bold">
        ¿Cerrar sesión?
      </h2>
      <p className="my-4 text-sm">
        Tendrás que volver a iniciar sesión para acceder a tus planes y
        mensajes.
      </p>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={busy}
          autoFocus
          className="rounded-xl border px-4 py-2"
          onClick={close}
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={busy}
          className="rounded-xl bg-violet-600 px-4 py-2 text-white"
          onClick={() => {
            setBusy(true);
            void logout()
              .then(close)
              .catch((e) =>
                toast(
                  e instanceof Error ? e.message : "No se pudo cerrar sesión",
                  true,
                ),
              )
              .finally(() => setBusy(false));
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </dialog>
  );
}
