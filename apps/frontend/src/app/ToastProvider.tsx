import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Notice } from "../components/ui/Controls";

type Toast = { id: number; message: string; error: boolean };

const Context = createContext<(message: string, error?: boolean) => void>(
  () => {},
);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const sequence = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const notify = useCallback((message: string, error = false) => {
    const id = ++sequence.current;
    setItems((old) => [...old.slice(-3), { id, message, error }]);
    timers.current.push(
      window.setTimeout(
        () => setItems((old) => old.filter((t) => t.id !== id)),
        6000,
      ),
    );
  }, []);

  return (
    <Context.Provider value={notify}>
      {children}
      <div className="fixed bottom-4 right-4 z-[80] grid max-w-[min(90vw,380px)] gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2 rounded-xl bg-white p-2 shadow-lg dark:bg-slate-900"
          >
            <Notice error={t.error}>{t.message}</Notice>
            <button
              aria-label="Cerrar aviso"
              onClick={() =>
                setItems((old) => old.filter((i) => i.id !== t.id))
              }
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </Context.Provider>
  );
}

export const useToast = () => useContext(Context);
