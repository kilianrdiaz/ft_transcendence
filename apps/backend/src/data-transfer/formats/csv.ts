import { EVENT_FIELDS } from '../event-fields';

function neutralizeFormula(text: string) {
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function escapeCsv(text: string) {
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    const doubled = text.replaceAll('"', '""');
    return '"' + doubled + '"';
  }
  return text;
}

function toText(value: unknown) {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function toCsvRow(values: unknown[]) {
  return values
    .map((value) => escapeCsv(neutralizeFormula(toText(value))))
    .join(',');
}

export function toCsv(events: Record<string, unknown>[]) {
  const header = toCsvRow([...EVENT_FIELDS]);
  const rows = events.map((event) =>
    toCsvRow(EVENT_FIELDS.map((field) => event[field])),
  );
  return [header, ...rows].join('\n');
}
