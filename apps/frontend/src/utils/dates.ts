export function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
export function shortDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
  });
}
export function longDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString("es-ES", {
    dateStyle: "full",
  });
}
export function localDateTime(date: string, time: string): Date {
  return new Date(`${date}T${time}:00`);
}
export function plusOneHour(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  return `${String((hours + 1) % 24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Local calendar day (not UTC): messages near midnight belong to the user's day. */
export function chatDayKey(timestamp: string | Date): string {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function chatDayLabel(timestamp: string, now = new Date()): string {
  const key = chatDayKey(timestamp);
  if (key === chatDayKey(now)) return "Hoy";
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (key === chatDayKey(yesterday)) return "Ayer";
  return new Date(timestamp).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
export function chatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}
