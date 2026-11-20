import { plainToInstance } from 'class-transformer';
import { CreateEventDto } from '../events/dto/create-event.dto';
import { EVENT_FIELDS } from './event-fields';
import { validate } from 'class-validator';

export function toCreateDto(raw: Record<string, unknown>){

	const fields = Object.fromEntries(EVENT_FIELDS.map((field) =>
							  [field, raw[field]]));
	return plainToInstance(CreateEventDto, fields);
}

export async function findErrors(dto: CreateEventDto){

	const errors = await validate(dto);
	return errors.flatMap((error) => Object.values(error.constraints ?? {}));
}
