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

/** Dates and times are local to the viewer, as in the existing event form. */
export type EventInterval = {
  date: string;
  endDate: string;
  time: string;
  endTime: string;
};
export function eventInterval(event: EventInterval): [Date, Date] {
  return [
    localDateTime(event.date, event.time),
    localDateTime(event.endDate, event.endTime),
  ];
}

/** Compact labels for cards; full labels for details and sharing. */
export function eventDateLabel(event: EventInterval, detailed = false): string {
  const { date, endDate, time, endTime } = event;
  if (date === endDate)
    return detailed
      ? `${longDate(date)} · ${time}–${endTime}`
      : `${shortDate(date)} · ${time}`;
  if (detailed)
    return `${longDate(date)} · ${time} — ${longDate(endDate)} · ${endTime}`;
  const crossYear = date.slice(0, 4) !== endDate.slice(0, 4);
  const label = (value: string) =>
    crossYear
      ? new Date(`${value}T12:00:00`).toLocaleDateString("es-ES", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : shortDate(value);
  return `${label(date)} · ${time} — ${label(endDate)} · ${endTime}`;
}

/** The filter includes every event that intersects the selected calendar days. */
export function intersectsDateRange(
  event: EventInterval,
  from: string | null,
  to: string | null,
): boolean {
  const [start, end] = eventInterval(event);
  if (from && end <= localDateTime(from, "00:00")) return false;
  if (to) {
    const afterLastDay = localDateTime(to, "00:00");
    afterLastDay.setDate(afterLastDay.getDate() + 1);
    if (start >= afterLastDay) return false;
  }
  return true;
}
