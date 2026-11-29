import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  danger?: boolean;
};

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void };

const Context = createContext<(options: ConfirmOptions) => Promise<boolean>>(
  () => Promise.resolve(false),
);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const ref = useRef<HTMLDialogElement>(null);

  const ask = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setPending({ ...options, resolve })),
    [],
  );

  function answer(ok: boolean) {
    pending?.resolve(ok);
    setPending(null);
  }

  useEffect(() => {
    const d = ref.current;
    if (pending && !d?.open) d?.showModal();
    else if (!pending && d?.open) d.close();
  }, [pending]);

  return (
    <Context.Provider value={ask}>
      {children}
      <dialog
        ref={ref}
        aria-labelledby="confirm-title"
        aria-describedby={pending?.message ? "confirm-message" : undefined}
        onCancel={(e) => {
          e.preventDefault();
          answer(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") e.stopPropagation();
        }}
        className="m-auto w-[min(90vw,400px)] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/60 dark:bg-slate-900 dark:text-white"
      >
        {pending && (
          <>
            <h2 id="confirm-title" className="text-xl font-bold">
              {pending.title}
            </h2>
            {pending.message && (
              <p
                id="confirm-message"
                className="my-4 text-sm text-slate-600 dark:text-slate-300"
              >
                {pending.message}
              </p>
            )}
            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                autoFocus
                className="rounded-xl border px-4 py-2"
                onClick={() => answer(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={`rounded-xl px-4 py-2 text-white ${pending.danger ? "bg-rose-600" : "bg-violet-600"}`}
                onClick={() => answer(true)}
              >
                {pending.confirmLabel ?? "Aceptar"}
              </button>
            </div>
          </>
        )}
      </dialog>
    </Context.Provider>
  );
}

export const useConfirm = () => useContext(Context);
