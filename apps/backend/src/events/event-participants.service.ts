import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ParticipantStatus } from '../generated/prisma/client';

@Injectable()
export class EventParticipantsService {
  constructor(private readonly prisma: PrismaService) {}

  create(eventId: string, userId: string, status: ParticipantStatus) {
    return this.prisma.eventParticipant.create({
      data: { eventId, userId, status },
    });
  }

  findOne(eventId: string, userId: string) {
    return this.prisma.eventParticipant.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
  }

  update(eventId: string, userId: string, status: ParticipantStatus) {
    return this.prisma.eventParticipant.update({
      where: { eventId_userId: { eventId, userId } },
      data: { status },
    });
  }

  remove(eventId: string, userId: string) {
    return this.prisma.eventParticipant.delete({
      where: { eventId_userId: { eventId, userId } },
    });
  }

  async setStatus(eventId: string, userId: string, status: ParticipantStatus) {
    const existing = await this.findOne(eventId, userId);
    return existing
      ? this.update(eventId, userId, status)
      : this.create(eventId, userId, status);
  }

  async inviteMany(eventId: string, userIds: string[]) {
    const created = await this.prisma.eventParticipant.createManyAndReturn({
      data: userIds.map((userId) => ({
        eventId,
        userId,
        status: 'INVITED' as const,
      })),
      skipDuplicates: true,
    });
    return created.map((p) => p.userId);
  }

  findPendingFor(userId: string) {
    return this.prisma.eventParticipant.findMany({
      where: { userId, status: 'INVITED' },
    });
  }
}
