import type { ReactNode } from "react";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import { Icon } from "./Icon";
import { secondary, sectionTitle, surface } from "./styles";

/** Generic modal: dark backdrop, focus trap, Escape and close button. */
export function Modal({
  title,
  onClose,
  busy = false,
  children,
}: {
  title: string;
  onClose: () => void;
  busy?: boolean;
  children: ReactNode;
}) {
  const close = () => {
    if (!busy) onClose();
  };
  const ref = useDialogFocus(true, close);
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-slate-950/70 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`${surface} max-h-[92dvh] w-full max-w-lg overflow-y-auto p-5 sm:p-7`}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="modal-title" className={sectionTitle}>
            {title}
          </h2>
          <button
            type="button"
            disabled={busy}
            className={secondary}
            aria-label="Cerrar"
            onClick={close}
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
