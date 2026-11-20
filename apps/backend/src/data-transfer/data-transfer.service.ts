import { Injectable } from '@nestjs/common';
import { EventsService } from '../events/events.service';
import { pickEventFields } from './event-fields';
import { toCsv } from './formats/csv';
import { toIcal } from './formats/ical';

@Injectable()
export class DataTransferService {
	
	constructor(private readonly eventsService: EventsService){}

	private async findMyEvents(userId: string){
	
		const events = await this.eventsService.findAll(userId);
		return events.filter((event) => event.owned || event.attending);
	}

	async exportEvents(userId: string, format: string){
	
		const events = await this.findMyEvents(userId);
		const cards = events.map((event) => pickEventFields(event));
		if (format === 'csv')
			return toCsv(cards);
		if (format === 'ical')
			return toIcal(cards);
		return cards;
	}
}
