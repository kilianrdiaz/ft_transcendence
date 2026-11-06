import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { PrismaService } from '../prisma/prisma.service';
import { EventParticipantsService } from './event-participants.service';
import { publicUserSelect } from '../users/public-user.select';
import type { Prisma } from '../generated/prisma/client';

const eventInclude = {
  owner: { select: publicUserSelect },
  participants: { include: { user: { select: publicUserSelect } } },
} satisfies Prisma.EventInclude;

type EventWithRelations = Prisma.EventGetPayload<{ include: typeof eventInclude }>;

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly participants: EventParticipantsService,
  ) {}

  // ---------- helpers ----------

  private assertValidRange(startsAt: Date, endsAt: Date) {
    if (endsAt <= startsAt) {
      throw new BadRequestException('endsAt must be after startsAt');
    }
  }

  // Eventos que puede ver `userId`
  private async visibleWhere(userId: string): Promise<Prisma.EventWhereInput> {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ requesterId: userId }, { addresseeId: userId }],
      },
    });
    const friendIds = friendships.map((f) =>
      f.requesterId === userId ? f.addresseeId : f.requesterId,
    );

    return {
      OR: [
        { ownerId: userId },
        { visibility: 'PUBLIC' },
        { visibility: 'SHARED', ownerId: { in: friendIds } },
        { visibility: 'PRIVATE', participants: { some: { userId } } },
      ],
    };
  }

  // Añade owned / attending / participantStatus
  private format(event: EventWithRelations, userId: string) {
    const mine = event.participants.find((p) => p.userId === userId);
    return {
      ...event,
      owned: event.ownerId === userId,
      attending: mine?.status === 'ACCEPTED',
      participantStatus: mine?.status ?? null,
    };
  }

  // Devuelve el evento solo si lo puede ver el usuario
  private async getOwned(userId: string, id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    if (event.ownerId !== userId) {
      throw new ForbiddenException('Only the owner can do this');
    }
    return event;
  }

  async findByOwner(viewerId: string, ownerId: string) {
    const events = await this.prisma.event.findMany({
      where: { AND: [{ ownerId }, await this.visibleWhere(viewerId)] },
      include: eventInclude,
      orderBy: { startsAt: 'asc' },
    });
    return events.map((e) => this.format(e, viewerId));
  }

  // ---------- CRUD ----------

  async create(userId: string, dto: CreateEventDto) {
    this.assertValidRange(new Date(dto.startsAt), new Date(dto.endsAt));
    const { inviteeIds = [], ...data } = dto;

    const event = await this.prisma.event.create({
      data: { ...data, ownerId: userId },
    });

    const toInvite = inviteeIds.filter((u) => u !== userId);
    if (toInvite.length) await this.participants.inviteMany(event.id, toInvite);

    return this.findOne(userId, event.id);
  }

  async findAll(userId: string) {
    const events = await this.prisma.event.findMany({
      where: await this.visibleWhere(userId),
      include: eventInclude,
      orderBy: { startsAt: 'asc' },
    });
    return events.map((e) => this.format(e, userId));
  }

  async findOne(userId: string, id: string) {
    const event = await this.prisma.event.findFirst({
      where: { id, ...(await this.visibleWhere(userId)) },
      include: eventInclude,
    });
    if (!event) throw new NotFoundException('Event not found');
    return this.format(event, userId);
  }

  async update(userId: string, id: string, dto: UpdateEventDto) {
    const current = await this.getOwned(userId, id);

    const startsAt = dto.startsAt ? new Date(dto.startsAt) : current.startsAt;
    const endsAt = dto.endsAt ? new Date(dto.endsAt) : current.endsAt;
    this.assertValidRange(startsAt, endsAt);

    const { inviteeIds = [], ...data } = dto;
    await this.prisma.event.update({ where: { id }, data });

    const toInvite = inviteeIds.filter((u) => u !== userId);
    if (toInvite.length) await this.participants.inviteMany(id, toInvite);

    return this.findOne(userId, id);
  }

  async remove(userId: string, id: string) {
    await this.getOwned(userId, id);
    await this.prisma.event.delete({ where: { id } });
    return { deleted: true };
  }

  // ---------- participación e invitaciones ----------

  async attend(userId: string, id: string) {
    await this.findOne(userId, id); // 404 si no lo puede ver
    await this.participants.setStatus(id, userId, 'ACCEPTED');
    return this.findOne(userId, id);
  }

  async decline(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.participants.setStatus(id, userId, 'DECLINED');
    return { declined: true };
  }

  async cancelAttendance(userId: string, id: string) {
    await this.participants.remove(id, userId); // P2025 -> 404
    return { cancelled: true };
  }

  async invite(userId: string, id: string, userIds: string[]) {
    await this.getOwned(userId, id);
    await this.participants.inviteMany(id, userIds.filter((u) => u !== userId));
    return this.findOne(userId, id);
  }

  async removeParticipant(userId: string, id: string, targetUserId: string) {
    await this.getOwned(userId, id);
    if (targetUserId === userId) {
      throw new BadRequestException('The owner cannot be removed');
    }
    await this.participants.remove(id, targetUserId); // P2025 -> 404 si no participaba
    return this.findOne(userId, id);
  }

  myInvitations(userId: string) {
    return this.participants.findPendingFor(userId);
  }

  respondInvitation(userId: string, id: string, status: 'ACCEPTED' | 'DECLINED') {
    return this.participants.update(id, userId, status); // P2025 -> 404
  }
}