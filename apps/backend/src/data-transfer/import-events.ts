import { plainToInstance } from 'class-transformer';
import { CreateEventDto } from '../events/dto/create-event.dto';
import { EVENT_FIELDS } from './event-fields';
import { validate } from 'class-validator';
import { BadRequestException } from '@nestjs/common';

export function toCreateDto(raw: Record<string, unknown>) {
  const fields = Object.fromEntries(
    EVENT_FIELDS.map((field) => [field, raw[field]]),
  );
  return plainToInstance(CreateEventDto, fields);
}

export async function findErrors(dto: CreateEventDto) {
  const errors = await validate(dto);
  return errors.flatMap((error) => Object.values(error.constraints ?? {}));
}

export function parseJsonList(content: string) {
  try {
    return JSON.parse(content);
  } catch {
    throw new BadRequestException('El archivo no es un JSON válido');
  }
}

export type ImportResult = {
  created: number;
  failed: { index: number; errors: string[] }[];
};

export function toImportResponse(result: ImportResult) {
  return {
    imported: result.created,
    errors: result.failed.flatMap((item) =>
      item.errors.map(
        (message) => 'Evento ' + (item.index + 1) + ': ' + message,
      ),
    ),
  };
}
