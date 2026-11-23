import { field } from "./styles";
const pad = (n: number) => String(n).padStart(2, "0");
/** Explicit numeric hour/minute selects, independent of OS/browser locale. */
export function TimeInput24({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const [hour = "00", minute = "00"] = value.split(":");
  return (
    <div
      role="group"
      aria-label={label}
      className="flex min-w-0 items-center gap-1"
    >
      <select
        required
        aria-label={`${label}: horas (00 a 23)`}
        className={`${field} flex-1 px-1 text-center tabular-nums`}
        value={hour}
        onChange={(e) => onChange(`${e.target.value}:${minute || "00"}`)}
      >
        {Array.from({ length: 24 }, (_, i) => (
          <option key={i} value={pad(i)}>
            {pad(i)}
          </option>
        ))}
      </select>
      <span aria-hidden="true">:</span>
      <select
        required
        aria-label={`${label}: minutos (00 a 59)`}
        className={`${field} flex-1 px-1 text-center tabular-nums`}
        value={minute}
        onChange={(e) => onChange(`${hour || "00"}:${e.target.value}`)}
      >
        {Array.from({ length: 60 }, (_, i) => (
          <option key={i} value={pad(i)}>
            {pad(i)}
          </option>
        ))}
      </select>
    </div>
  );
}
