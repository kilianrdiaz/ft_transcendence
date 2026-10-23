import { Injectable } from '@nestjs/common';
import { CreateEventParticipantDto } from './dto/create-event-participant.dto';
import { UpdateEventParticipantDto } from './dto/update-event-participant.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EventParticipantsService {

  constructor(private readonly prisma: PrismaService) {}

  create(createEventParticipantDto: CreateEventParticipantDto) {
    return this.prisma.eventParticipant.create ({
    data: { ...createEventParticipantDto}, });
  }

  findAll() {
    return this.prisma.eventParticipant.findMany();
  }

  findOne(eventId: string, userId: string) {
    return this.prisma.eventParticipant.findUnique({ where: { eventId_userId: { eventId, userId } }});
  }

  update(eventId: string, userId: string,  updateEventParticipantDto: UpdateEventParticipantDto) {
    return this.prisma.eventParticipant.update({ where: { eventId_userId: { eventId, userId } }, data: updateEventParticipantDto });
  }

  remove(eventId: string, userId: string) {
    return this.prisma.eventParticipant.delete({ where: { eventId_userId: { eventId, userId } }});
  }
}
