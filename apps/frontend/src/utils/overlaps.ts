import type { EventFormValues, EventItem } from '../types'
import { plusOneHour } from './dates'

/** Dos intervalos [inicio, fin) coinciden si A.inicio < B.fin y B.inicio < A.fin.
 * Que uno termine exactamente cuando empieza otro NO es conflicto. */
export function findOverlaps(
  candidate: Pick<EventFormValues,'date'|'time'|'endTime'>,
  events: EventItem[],
  excludeId?: string,
): EventItem[] {
  const start = new Date(`${candidate.date}T${candidate.time}:00`).getTime()
  const end = new Date(`${candidate.date}T${candidate.endTime || plusOneHour(candidate.time)}:00`).getTime()
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return []
  return events.filter(event => {
    if (event.id === excludeId || (!event.attending && !event.owned)) return false
    const otherStart = new Date(`${event.date}T${event.time}:00`).getTime()
    const otherEnd = new Date(`${event.date}T${event.endTime || plusOneHour(event.time)}:00`).getTime()
    return start < otherEnd && otherStart < end
  })
}
