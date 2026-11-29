import { useRealtime } from "../../app/RealtimeProvider";
export function Presence({
  userId,
  online,
}: {
  userId: string;
  online?: boolean | null;
}) {
  const state = useRealtime();
  if (online == null) return null;
  const value = state.connected ? (state.presence[userId] ?? online) : null;
  return (
    <span className="flex items-center gap-1 text-xs">
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${
          value ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {value === null
        ? "Estado no disponible"
        : value
          ? "En línea"
          : "Desconectado"}
    </span>
  );
}
