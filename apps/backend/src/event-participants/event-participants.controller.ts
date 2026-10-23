import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { EventParticipantsService } from './event-participants.service';
import { CreateEventParticipantDto } from './dto/create-event-participant.dto';
import { UpdateEventParticipantDto } from './dto/update-event-participant.dto';

@Controller('event-participants')
export class EventParticipantsController {
  constructor(private readonly eventParticipantsService: EventParticipantsService) {}

  @Post()
  create(@Body() createEventParticipantDto: CreateEventParticipantDto) {
    return this.eventParticipantsService.create(createEventParticipantDto);
  }

  @Get()
  findAll() {
    return this.eventParticipantsService.findAll();
  }

  @Get(':eventId/:userId')
  findOne(@Param('eventId') eventId: string, @Param('userId') userId: string) {
    return this.eventParticipantsService.findOne(eventId, userId);
  }

  @Patch(':eventId/:userId')
  update(@Param('eventId') eventId: string, @Param('userId') userId: string,  @Body() updateEventParticipantDto: UpdateEventParticipantDto) {
    return this.eventParticipantsService.update(eventId, userId, updateEventParticipantDto);
  }

  @Delete(':eventId/:userId')
  remove(@Param('eventId') eventId: string, @Param('userId') userId: string) {
    return this.eventParticipantsService.remove(eventId, userId);
  }
}
