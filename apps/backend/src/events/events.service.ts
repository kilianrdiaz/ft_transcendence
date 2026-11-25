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
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/notification-type';
import { ConversationsService } from '../conversations/conversations.service';
import { CreateGroupEventDto } from './dto/create-group-event.dto';

const eventInclude = (userId: string) =>
  ({
    owner: { select: publicUserSelect },
    participants: { include: { user: { select: publicUserSelect } } },
    group: {
      select: {
        id: true,
        name: true,
        members: { where: { userId }, select: { role: true } },
      },
    },
  }) satisfies Prisma.EventInclude;

type EventWithRelations = Prisma.EventGetPayload<{
  include: ReturnType<typeof eventInclude>;
}>;

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly participants: EventParticipantsService,
    private readonly notifications: NotificationsService,
    private readonly conversations: ConversationsService,
  ) { }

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
        { ownerId: userId, visibility: { not: 'GROUP' } },
        { visibility: 'PUBLIC' },
        { visibility: 'SHARED', ownerId: { in: friendIds } },
        { visibility: 'PRIVATE', participants: { some: { userId } } },
        { visibility: 'GROUP', group: { members: { some: { userId } } } },
      ],
    };
  }

  // Añade owned / attending / participantStatus
  private format(event: EventWithRelations, userId: string) {
    const mine = event.participants.find((p) => p.userId === userId);
    const { group, ...rest } = event;
    const canManage = group ? group.members[0]?.role === 'ADMIN' : event.ownerId === userId;
    return {
      ...rest,
      group: group ? { id: group.id, name: group.name } : null,
      owned: canManage,
      attending: mine?.status === 'ACCEPTED',
      participantStatus: mine?.status ?? null,
    };
  }

  // Devuelve el evento solo si lo puede ver el usuario
  private async getManageable(userId: string, id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    if (event.groupId) {
      const member = await this.prisma.groupMember.findUnique({
        where: { groupId_userId: { groupId: event.groupId, userId } },
      });
      if (!member) throw new NotFoundException('Event not found');
      if (member.role !== 'ADMIN') throw new ForbiddenException('Only group admins can do this');
    } else if (event.ownerId !== userId) {
      throw new ForbiddenException('Only the owner can do this');
    }
    return event;
  }

  async findByOwner(viewerId: string, ownerId: string) {
    const events = await this.prisma.event.findMany({
      where: { AND: [{ ownerId }, await this.visibleWhere(viewerId)] },
      include: eventInclude(viewerId),
      orderBy: { startsAt: 'asc' },
    });
    return events.map((e) => this.format(e, viewerId));
  }

  // Participantes que han aceptado
  private async attendees(eventId: string, exclude: string[] = []) {
    const rows = await this.prisma.eventParticipant.findMany({
      where: { eventId, status: 'ACCEPTED', userId: { notIn: exclude } },
      select: { userId: true },
    });
    return rows.map((r) => r.userId);
  }

  private async notifyInvited(
    event: { id: string; title: string; startsAt: Date },
    actorId: string,
    userIds: string[],
  ) {
    if (!userIds.length) return;
    await this.notifications.notify(
      userIds,
      NotificationType.EVENT_INVITATION,
      {
        eventId: event.id,
        eventTitle: event.title,
        startsAt: event.startsAt.toISOString(),
        from: await this.notifications.actor(actorId),
      },
    );
  }

  // ---------- CRUD ----------

  async create(userId: string, dto: CreateEventDto) {
    if (dto.visibility === 'GROUP') {
      throw new BadRequestException('Group events are created from their group');
    }
    this.assertValidRange(new Date(dto.startsAt), new Date(dto.endsAt));
    const { inviteeIds = [], ...data } = dto;
    if (data.visibility === 'PERSONAL' && inviteeIds.length)
      throw new BadRequestException(
        'Los planes personales no admiten invitados',
      );

    const event = await this.prisma.event.create({
      data: { ...data, ownerId: userId },
    });

    const invited = await this.participants.inviteMany(
      event.id,
      inviteeIds.filter((u) => u !== userId),
    );
    await this.notifyInvited(event, userId, invited);

    return this.findOne(userId, event.id);
  }

  async findAll(userId: string) {
    const events = await this.prisma.event.findMany({
      where: await this.visibleWhere(userId),
      include: eventInclude(userId),
      orderBy: { startsAt: 'asc' },
    });
    return events.map((e) => this.format(e, userId));
  }

  async findOne(userId: string, id: string) {
    const event = await this.prisma.event.findFirst({
      where: { id, ...(await this.visibleWhere(userId)) },
      include: eventInclude(userId),
    });
    if (!event) throw new NotFoundException('Event not found');
    return this.format(event, userId);
  }

  async update(userId: string, id: string, dto: UpdateEventDto) {
    const current = await this.getManageable(userId, id);

    if (dto.visibility && (dto.visibility === 'GROUP') !== Boolean(current.groupId)) {
      throw new BadRequestException('The visibility of group events cannot be changed');
    }
    if (current.groupId && dto.inviteeIds?.length) {
      throw new BadRequestException('Group events have no invitations: all members take part');
    }

    const startsAt = dto.startsAt ? new Date(dto.startsAt) : current.startsAt;
    const endsAt = dto.endsAt ? new Date(dto.endsAt) : current.endsAt;
    this.assertValidRange(startsAt, endsAt);

    const { inviteeIds = [], ...data } = dto;
    if (
      (data.visibility ?? current.visibility) === 'PERSONAL' &&
      inviteeIds.length
    )
      throw new BadRequestException(
        'Los planes personales no admiten invitados',
      );
    const updated = await this.prisma.event.update({ where: { id }, data });

    const invited = await this.participants.inviteMany(
      id,
      inviteeIds.filter((u) => u !== userId),
    );
    await this.notifyInvited(updated, userId, invited);

    if (Object.keys(data).length) {
      const attendees = await this.attendees(id, [userId]);
      await this.notifications.notify(
        attendees,
        NotificationType.EVENT_UPDATED,
        {
          eventId: id,
          eventTitle: updated.title,
          from: await this.notifications.actor(userId),
        },
      );
      await this.notifications.updateEventInvitations(id, {
        eventTitle: updated.title,
        startsAt: updated.startsAt.toISOString(),
      });
    }

    return this.findOne(userId, id);
  }

  async remove(userId: string, id: string) {
    const event = await this.getManageable(userId, id);
    const attendees = await this.attendees(id, [userId]); // antes del borrado en cascada
    await this.conversations.deleteEventChat(id);
    await this.prisma.event.delete({ where: { id } });
    await this.notifications.notify(attendees, NotificationType.EVENT_DELETED, {
      eventTitle: event.title,
      startsAt: event.startsAt.toISOString(),
      from: await this.notifications.actor(userId),
    });
    await this.notifications.removeEventInvitations(id);
    return { deleted: true };
  }

  //Borra varios eventos a la vez
  async bulkRemove(userId: string, ids: string[]){
  
    if (!Array.isArray(ids))
	    throw new BadRequestException(
	    	'El Cuerpo debe ser una lista de ids');

	const results = await Promise.all(ids.map((id) => 
					      this.removeOne(userId, id)));
	const withIndex = results.map((errors, index) => ({index, errors}));
	const failed = withIndex.filter((item) => item.errors.length > 0);
	return { deleted: results.length - failed.length, failed };
  }

  //Borra un solo evento
  private async removeOne(userId: string, id: string){
  
	  try
	  {
		await this.remove(userId, id);
	  }
	  catch (error)
	  {
		  return [error instanceof Error ? error.message : 'Error desconocido'];
	  }
	  return [];
  }

  // ---------- participación e invitaciones ----------

  async attend(userId: string, id: string) {
    const event = await this.findOne(userId, id); // 404 si no lo puede ver
    if (event.visibility === 'PERSONAL')
      throw new BadRequestException(
        'Los planes personales no admiten participantes',
      );
    await this.participants.setStatus(id, userId, 'ACCEPTED');
    await this.conversations.addToEventChat(id, userId);

    if (!event.owned && event.participantStatus !== 'ACCEPTED') {
      await this.notifications.notify(
        [event.ownerId],
        NotificationType.EVENT_JOINED,
        {
          eventId: id,
          eventTitle: event.title,
          from: await this.notifications.actor(userId),
        },
      );
    }
    return this.findOne(userId, id);
  }

  async decline(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.participants.setStatus(id, userId, 'DECLINED');
    await this.conversations.removeFromEventChat(id, userId);
    return { declined: true };
  }

  async cancelAttendance(userId: string, id: string) {
    await this.participants.remove(id, userId); // P2025 -> 404
    await this.conversations.removeFromEventChat(id, userId);
    return { cancelled: true };
  }

  async invite(userId: string, id: string, userIds: string[]) {
    const event = await this.getManageable(userId, id);
    if (event.groupId) {
      throw new BadRequestException('Not available for group events');
    }
    if (event.visibility === 'PERSONAL')
      throw new BadRequestException(
        'Los planes personales no admiten invitados',
      );
    const invited = await this.participants.inviteMany(
      id,
      userIds.filter((u) => u !== userId),
    );
    await this.notifyInvited(event, userId, invited);
    return this.findOne(userId, id);
  }

  async removeParticipant(userId: string, id: string, targetUserId: string) {
    const event = await this.getManageable(userId, id);
    if (event.groupId) {
      throw new BadRequestException('Not available for group events');
    }
    if (targetUserId === userId) {
      throw new BadRequestException('The owner cannot be removed');
    }
    const participant = await this.participants.findOne(id, targetUserId);
    await this.participants.remove(id, targetUserId); // P2025 -> 404 si no participaba
    await this.conversations.removeFromEventChat(id, targetUserId);

    if (participant?.status === 'ACCEPTED') {
      await this.notifications.notify(
        [targetUserId],
        NotificationType.EVENT_REMOVED,
        {
          eventTitle: event.title,
          from: await this.notifications.actor(userId),
        },
      );
    }
    await this.notifications.removeEventInvitations(id, [targetUserId]);
    return this.findOne(userId, id);
  }

  myInvitations(userId: string) {
    return this.participants.findPendingFor(userId);
  }

  async respondInvitation(
    userId: string,
    id: string,
    status: 'ACCEPTED' | 'DECLINED',
  ) {
    const before = await this.participants.findOne(id, userId);
    const updated = await this.participants.update(id, userId, status); // P2025 -> 404

    if (status === 'ACCEPTED') {
      await this.conversations.addToEventChat(id, userId);
    } else {
      await this.conversations.removeFromEventChat(id, userId);
    }

    if (status === 'ACCEPTED' && before?.status !== 'ACCEPTED') {
      const event = await this.prisma.event.findUniqueOrThrow({
        where: { id },
        select: { ownerId: true, title: true },
      });
      await this.notifications.notify(
        [event.ownerId],
        NotificationType.EVENT_JOINED,
        {
          eventId: id,
          eventTitle: event.title,
          from: await this.notifications.actor(userId),
        },
      );
    }
    return updated;
  }

  // ---------- eventos de grupo ----------

  private async assertGroupMember(groupId: string, userId: string) {
    const member = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });
    if (!member) throw new NotFoundException('Group not found');
    return member;
  }

  async findGroupEvents(userId: string, groupId: string) {
    await this.assertGroupMember(groupId, userId);
    const events = await this.prisma.event.findMany({
      where: { groupId },
      include: eventInclude(userId),
      orderBy: { startsAt: 'asc' },
    });
    return events.map((e) => this.format(e, userId));
  }

  async createGroupEvent(userId: string, groupId: string, dto: CreateGroupEventDto) {
    const member = await this.assertGroupMember(groupId, userId);
    if (member.role !== 'ADMIN') {
      throw new ForbiddenException('Only group admins can create group events');
    }
    this.assertValidRange(new Date(dto.startsAt), new Date(dto.endsAt));

    const members = await this.prisma.groupMember.findMany({
      where: { groupId },
      select: { userId: true },
    });
    const event = await this.prisma.event.create({
      data: {
        ...dto,
        visibility: 'GROUP',
        groupId,
        ownerId: userId,
        participants: {
          create: members.map((m) => ({ userId: m.userId, status: 'ACCEPTED' as const })),
        },
      },
    });
    
    for (const m of members) {
      await this.conversations.addToEventChat(event.id, m.userId);
    }

    const group = await this.prisma.group.findUniqueOrThrow({
      where: { id: groupId },
      select: { name: true },
    });
    await this.notifications.notify(
      members.map((m) => m.userId).filter((id) => id !== userId),
      NotificationType.GROUP_EVENT_CREATED,
      {
        eventId: event.id,
        eventTitle: event.title,
        startsAt: event.startsAt.toISOString(),
        groupId,
        groupName: group.name,
        from: await this.notifications.actor(userId),
      },
    );
    
    return this.findOne(userId, event.id);
  }
}
