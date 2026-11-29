import { Injectable, BadRequestException } from '@nestjs/common';
import { EventsService } from '../events/events.service';
import { pickEventFields } from './event-fields';
import { toCsv } from './formats/csv';
import { toIcal } from './formats/ical';
import {
  toCreateDto,
  findErrors,
  parseJsonList,
  toImportResponse,
} from './import-events';
const EXPORT_FORMATS = ['json', 'csv', 'ical'];
const MAX_IMPORT = 200;

@Injectable()
export class DataTransferService {
  constructor(private readonly eventsService: EventsService) {}

  private async findMyEvents(userId: string) {
    const events = await this.eventsService.findAll(userId);
    return events.filter((event) => event.owned && !event.group);
  }

  async exportEvents(userId: string, format: string) {
    if (!EXPORT_FORMATS.includes(format))
      throw new BadRequestException('Formato no válido: usa json, csv o ics');
    const events = await this.findMyEvents(userId);
    const cards = events.map((event) => pickEventFields(event));
    if (format === 'csv') return toCsv(cards);
    if (format === 'ical')
      return toIcal(
        events.map((event) => ({ ...pickEventFields(event), id: event.id })),
      );
    return cards;
  }

  async importEvents(userId: string, events: Record<string, unknown>[]) {
    if (!Array.isArray(events))
      throw new BadRequestException('El cuerpo debe ser una lista de eventos');
    if (events.length > MAX_IMPORT)
      throw new BadRequestException(
        'Máximo ' + MAX_IMPORT + ' eventos por importación',
      );

    const results: string[][] = [];

    for (const rawEvent of events)
      results.push(await this.importOne(userId, rawEvent));

    const withIndex = results.map((errors, index) => ({ index, errors }));
    const failed = withIndex.filter((item) => item.errors.length > 0);
    
    return { created: results.length - failed.length, failed };
  }

  private async importOne(userId: string, rawEvent: Record<string, unknown>) {
    if (
      typeof rawEvent !== 'object' ||
      rawEvent === null ||
      Array.isArray(rawEvent)
    )
      return ['No es un evento válido'];
    const dto = toCreateDto(rawEvent);
    const errors = await findErrors(dto);
    try {
      if (errors.length === 0) await this.eventsService.create(userId, dto);
    } catch (error) {
      return [error instanceof Error ? error.message : 'Error desconocido'];
    }
    return errors;
  }

  async importFromFile(userId: string, format: string, content: string) {
    if (format !== 'json')
      throw new BadRequestException('Solo se admite el formato JSON');
    const events = parseJsonList(content);
    const result = await this.importEvents(userId, events);
    return toImportResponse(result);
  }
}
