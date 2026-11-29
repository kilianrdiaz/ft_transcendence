import { useRef, useState, type ChangeEvent } from "react";
import { secondary } from "./styles";

export function ImagePicker({
  value,
  onChange,
  label = "Imagen",
  aspect = "landscape",
}: {
  value?: string | null;
  onChange: (value: string | undefined) => void;
  label?: string;
  aspect?: "landscape" | "square";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  async function changed(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Elige JPG, PNG o WebP.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("El archivo no puede superar 8 MB.");
      return;
    }
    try {
      const original = await createImageBitmap(file);
      const max = aspect === "square" ? 400 : 900;
      const scale = Math.min(
        1,
        max / Math.max(original.width, original.height),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(original.width * scale));
      canvas.height = Math.max(1, Math.round(original.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No se ha podido leer la imagen");
      context.drawImage(original, 0, 0, canvas.width, canvas.height);
      original.close();
      const data = canvas.toDataURL("image/jpeg", 0.72);
      if (data.length > 900_000)
        throw new Error(
          "La imagen es demasiado grande incluso tras comprimirla",
        );
      onChange(data);
      setError("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo procesar la imagen",
      );
    }
  }
  return (
    <div className="space-y-2">
      <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>
      {value ? (
        <div
          className={`relative overflow-hidden rounded-2xl bg-slate-100 ${
            aspect === "square" ? "h-36 w-36" : "h-40 w-full"
          }`}
        >
          <img
            src={value}
            alt="Vista previa de la imagen elegida"
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div
          className={`${
            aspect === "square" ? "h-32 w-32" : "h-32 w-full"
          } grid place-items-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800`}
        >
          📷 Añadir foto
        </div>
      )}
      <input
        ref={input}
        className="sr-only"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label={label}
        onChange={(e) => void changed(e)}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={secondary}
          onClick={() => input.current?.click()}
        >
          {value ? "Cambiar imagen" : "Seleccionar imagen"}
        </button>
        {value && (
          <button
            type="button"
            className={secondary}
            onClick={() => onChange(undefined)}
          >
            Quitar imagen
          </button>
        )}
      </div>
      <p className="text-xs text-slate-500">
        JPG, PNG o WebP · máximo 8 MB · se reduce para esta demo local
      </p>
      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
