import type { Event } from '../generated/prisma/client';

export const EVENT_FIELDS = [
  'title',
  'description',
  'location',
  'startsAt',
  'endsAt',
  'allDay',
  'visibility',
  'category',
  'color',
  'imageUrl',
] as const;

export function pickEventFields(event: Event) {
  return Object.fromEntries(EVENT_FIELDS.map((field) => [field, event[field]]));
}
