import type { EventFormValues, EventItem } from "../types";
import { eventInterval } from "./dates";

export function findOverlaps(
  candidate: Pick<EventFormValues, "date" | "endDate" | "time" | "endTime">,
  events: EventItem[],
  excludeId?: string,
): EventItem[] {
  const [start, end] = eventInterval(candidate).map((d) => d.getTime());
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start)
    return [];
  return events.filter((event) => {
    if (event.id === excludeId || (!event.attending && !event.owned))
      return false;
    const [otherStart, otherEnd] = eventInterval(event).map((d) => d.getTime());
    return start < otherEnd && otherStart < end;
  });
}
