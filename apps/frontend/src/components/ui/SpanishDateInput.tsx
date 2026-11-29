import { useEffect, useId, useRef, useState } from "react";
import { field } from "./styles";
import { Icon } from "./Icon";

const display = (iso: string) => iso.split("-").reverse().join("/");
const pad = (n: number) => String(n).padStart(2, "0");

const localISO = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const firstMonth = (iso: string) => {
  const d = iso ? new Date(`${iso}T12:00:00`) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  return new Date(safe.getFullYear(), safe.getMonth(), 1);
};

const fullDate = new Intl.DateTimeFormat("es-ES", { dateStyle: "full" });

const monthName = new Intl.DateTimeFormat("es-ES", {
  month: "long",
  year: "numeric",
});

export function SpanishDateInput({
  value,
  onChange,
  required = false,
  id,
}: {
  value: string;
  onChange: (iso: string) => void;
  required?: boolean;
  id?: string;
}) {
  const [text, setText] = useState(display(value)),
    [open, setOpen] = useState(false),
    [month, setMonth] = useState(() => firstMonth(value));
  const input = useRef<HTMLInputElement>(null),
    wrapper = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const calendarId = useId();
  useEffect(() => {
    setText(display(value));
    input.current?.setCustomValidity("");
  }, [value]);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (e.target instanceof Node && !wrapper.current?.contains(e.target))
        setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function choose(iso: string) {
    setText(display(iso));
    input.current?.setCustomValidity("");
    onChange(iso);
    setOpen(false);
    trigger.current?.focus();
  }
  const leading = (month.getDay() + 6) % 7,
    days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const today = localISO(new Date());
  return (
    <div
      ref={wrapper}
      className="relative min-w-0"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <div className="flex items-stretch gap-1">
        <input
          id={id}
          ref={input}
          type="text"
          inputMode="numeric"
          placeholder="DD/MM/AAAA"
          className={field}
          required={required}
          value={text}
          maxLength={10}
          onClick={() => {
            if (!open) {
              setMonth(firstMonth(value));
              setOpen(true);
            }
          }}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 8),
              raw = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)]
                .filter(Boolean)
                .join("/");
            setText(raw);
            const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw),
              iso = m ? `${m[3]}-${m[2]}-${m[1]}` : "";
            const date = new Date(`${iso}T00:00:00Z`),
              valid =
                !!m &&
                !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === iso;
            e.target.setCustomValidity(
              valid || (!raw && !required)
                ? ""
                : "Introduce una fecha válida DD/MM/AAAA",
            );
            if (valid) {
              onChange(iso);
              setMonth(firstMonth(iso));
            } else if (!raw) onChange("");
          }}
        />
        <button
          ref={trigger}
          type="button"
          aria-label={open ? "Cerrar calendario" : "Abrir calendario"}
          aria-expanded={open}
          aria-controls={open ? calendarId : undefined}
          className="shrink-0 rounded-xl border border-slate-200 px-3 hover:bg-violet-100 dark:border-slate-600 dark:hover:bg-violet-950"
          onClick={() => {
            if (!open) setMonth(firstMonth(value));
            setOpen((v) => !v);
          }}
        >
          <Icon name="calendar" />
        </button>
      </div>
      {open && (
        <div
          id={calendarId}
          role="group"
          aria-label="Seleccionar fecha"
          className="absolute left-0 top-full z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-600 dark:bg-slate-900 sm:p-3"
        >
          <div className="mb-2 flex items-center justify-between gap-1">
            <button
              type="button"
              aria-label="Mes anterior"
              className="rounded-lg px-3 py-1 hover:bg-violet-100 dark:hover:bg-violet-900"
              onClick={() =>
                setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
              }
            >
              ‹
            </button>
            <span
              aria-live="polite"
              className="text-center text-sm font-bold capitalize"
            >
              {monthName.format(month)}
            </span>
            <button
              type="button"
              aria-label="Mes siguiente"
              className="rounded-lg px-3 py-1 hover:bg-violet-100 dark:hover:bg-violet-900"
              onClick={() =>
                setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
              }
            >
              ›
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => (
              <span
                className="py-1 text-xs text-slate-500 dark:text-slate-400"
                key={d}
              >
                {d}
              </span>
            ))}
            {Array.from({ length: leading }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const day = new Date(
                  month.getFullYear(),
                  month.getMonth(),
                  i + 1,
                  12,
                ),
                iso = localISO(day);
              return (
                <button
                  key={iso}
                  type="button"
                  aria-label={fullDate.format(day)}
                  aria-pressed={iso === value}
                  aria-current={iso === today ? "date" : undefined}
                  onClick={() => choose(iso)}
                  className={`min-h-8 rounded-lg text-xs font-medium hover:bg-violet-100 dark:hover:bg-violet-900 ${
                    iso === value
                      ? "bg-violet-600 text-white hover:bg-violet-700 dark:hover:bg-violet-700"
                      : iso === today
                        ? "ring-1 ring-violet-500"
                        : ""
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between gap-2 border-t border-slate-200 pt-2 dark:border-slate-700">
            <button
              type="button"
              className="px-2 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300"
              onClick={() => choose(today)}
            >
              Hoy
            </button>
            <button
              type="button"
              className="px-2 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300"
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
