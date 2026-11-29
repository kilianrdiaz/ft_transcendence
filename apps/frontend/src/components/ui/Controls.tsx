import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { primary, secondary, field, surface } from "./styles";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "secondary" | "danger";
}) {
  return (
    <button
      type="button"
      {...props}
      className={`${
        variant === "primary"
          ? primary
          : variant === "secondary"
            ? secondary
            : "rounded-xl bg-rose-700 px-4 py-2 text-white"
      } disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    />
  );
}

export function Input({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"input">) {
  return <input {...props} className={`${field} ${className}`} />;
}

export function Select({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"select">) {
  return <select {...props} className={`${field} ${className}`} />;
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`${surface} p-5 ${className}`}>{children}</section>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-violet-100 px-2 py-1 text-xs font-semibold text-violet-900 dark:bg-violet-950 dark:text-violet-200">
      {children}
    </span>
  );
}

export function Spinner({ label = "Cargando…" }: { label?: string }) {
  return (
    <p role="status" className="flex items-center gap-2 text-sm">
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-full border-2 border-violet-500 border-t-transparent motion-reduce:animate-none"
      />
      {label}
    </p>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      {children}
    </label>
  );
}

export function Notice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p
      role={error ? "alert" : "status"}
      className={`rounded-xl p-3 text-sm ${
        error
          ? "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-100"
          : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
      }`}
    >
      {children}
    </p>
  );
}
