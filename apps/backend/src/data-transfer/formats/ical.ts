import { randomUUID } from 'node:crypto';

function escapeIcalText(text: string){

	  const step1 = text.replaceAll('\\', '\\\\');
	  const step2 = step1.replaceAll(';', '\\;');
	  const step3 = step2.replaceAll(',', '\\,');
	  const step4 = step3.replaceAll('\n', '\\n');
	  return step4;
}

function toIcalDate(date: Date){

	const iso = date.toISOString();
	const noMilliseconds = iso.slice(0, 19);
	const step1 = noMilliseconds.replaceAll('-', '');
	const step2 = step1.replaceAll(':', '');
	return step2 + 'Z';
}

function icalTextLine(name: string, value: unknown){

	if (value === null || value === undefined)
		return '';
	return name + ':' + escapeIcalText(String(value));
}

function toIcalEvent(card: Record<string, unknown>){

	return [
	  'BEGIN:VEVENT',
	  'UID:' + randomUUID() + '@planly',
	  'DTSTAMP:' + toIcalDate(new Date()),
	  'DTSTART:' + toIcalDate(card.startsAt as Date),
	  'DTEND:' + toIcalDate(card.endsAt as Date),
	  icalTextLine('SUMMARY', card.title),
	  icalTextLine('DESCRIPTION', card.description),
	  icalTextLine('LOCATION', card.location),
	  icalTextLine('CATEGORIES', card.category),
	  'END:VEVENT',
	  ].filter((line) => line !== '');
}

export function toIcal(events: Record<string, unknown>[]){

	const lines = [
	  'BEGIN:VCALENDAR',
	  'VERSION:2.0',
	  'PRODID:-//Planly//ES',
	  ...events.flatMap((event) => toIcalEvent(event)),
	  'END:VCALENDAR',
	];
	return lines.join('\r\n') + '\r\n';
}
