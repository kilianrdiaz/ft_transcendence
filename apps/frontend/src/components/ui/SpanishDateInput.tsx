import { useEffect, useRef, useState } from "react";
import { field } from "./styles";
const display = (iso: string) => iso.split("-").reverse().join("/");
export function SpanishDateInput({
  value,
  onChange,
  required = false,
}: {
  value: string;
  onChange: (iso: string) => void;
  required?: boolean;
}) {
  const [text, setText] = useState(display(value));
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setText(display(value));
    input.current?.setCustomValidity("");
  }, [value]);
  return (
    <input
      ref={input}
      type="text"
      inputMode="numeric"
      placeholder="DD/MM/AAAA"
      className={field}
      required={required}
      value={text}
      maxLength={10}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
        const raw = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)]
          .filter(Boolean)
          .join("/");
        setText(raw);
        const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw);
        const iso = m ? `${m[3]}-${m[2]}-${m[1]}` : "";
        const date = new Date(`${iso}T00:00:00Z`);
        const valid =
          !!m &&
          !Number.isNaN(date.getTime()) &&
          date.toISOString().slice(0, 10) === iso;
        e.target.setCustomValidity(
          valid || (!raw && !required)
            ? ""
            : "Introduce una fecha válida DD/MM/AAAA",
        );
        if (valid) onChange(iso);
        else if (!raw) onChange("");
      }}
    />
  );
}
