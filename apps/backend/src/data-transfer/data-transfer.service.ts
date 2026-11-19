import { Injectable } from '@nestjs/common';
import { EventsService } from '../events/events.service';
import { pickEventFields } from './event-fields';

@Injectable()
export class DataTransferService {
	
	constructor(private readonly eventsService: EventsService){}

	private async findMyEvents(userId: string){
	
		const events = await this.eventsService.findAll(userId);
		return events.filter((event) => event.owned || event.attending);
	}

	async exportEvents(userId: string){
	
		const events = await this.findMyEvents(userId);
		return events.map((event) => pickEventFields(event));
	}
}
