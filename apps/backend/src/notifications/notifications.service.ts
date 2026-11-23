import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationType } from './notification-type';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: NotificationsGateway,
  ) {}

  // Crea la misma noti para varios usuarios (sin duplicados)
  async notify(
    userIds: string[],
    type: NotificationType,
    data: Prisma.InputJsonValue,
  ) {
    const unique = [...new Set(userIds)];
    if (!unique.length) return [];
    const created = await this.prisma.notification.createManyAndReturn({
      data: unique.map((userId) => ({ userId, type, data })),
    });
    created.forEach((n) => this.gateway.emit(n));
    return created;
  }

  findAll(userId: string, page = 1, filter = 'all', kind = 'all') {
    return this.prisma.notification.findMany({
      where: {
        userId,
        ...(filter === 'unread'
          ? { readAt: null }
          : filter === 'read'
            ? { readAt: { not: null } }
            : {}),
        ...(kind === 'friends'
          ? {
              type: {
                in: [
                  NotificationType.FRIEND_REQUEST,
                  NotificationType.FRIEND_ACCEPTED,
                ],
              },
            }
          : kind === 'events'
            ? {
                type: {
                  notIn: [
                    NotificationType.FRIEND_REQUEST,
                    NotificationType.FRIEND_ACCEPTED,
                  ],
                },
              }
            : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (page - 1) * 50,
      take: 50,
    });
  }

  async unreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, readAt: null },
    });
    return { count };
  }

  async markRead(userId: string, id: string) {
    const { count } = await this.prisma.notification.updateMany({
      where: { id, userId },
      data: { readAt: new Date() },
    });
    if (!count) throw new NotFoundException('Notification not found');
    return { read: true };
  }

  async markAllRead(userId: string) {
    const { count } = await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { count };
  }

  // Actualiza los datos de las invitaciones de un evento (sin cambiar si están leídas)
  async updateEventInvitations(eventId: string, patch: Prisma.InputJsonObject) {
    const rows = await this.prisma.notification.findMany({
      where: {
        type: NotificationType.EVENT_INVITATION,
        data: { path: ['eventId'], equals: eventId },
      },
    });
    await this.prisma.$transaction(
      rows.map((n) =>
        this.prisma.notification.update({
          where: { id: n.id },
          data: {
            data: { ...((n.data ?? {}) as Prisma.JsonObject), ...patch },
          },
        }),
      ),
    );
  }

  // Archiva como leídas las invitaciones de un evento (de todos, o solo de algunos usuarios)
  removeEventInvitations(eventId: string, userIds?: string[]) {
    return this.prisma.notification.updateMany({
      where: {
        type: NotificationType.EVENT_INVITATION,
        data: { path: ['eventId'], equals: eventId },
        ...(userIds ? { userId: { in: userIds } } : {}),
        readAt: null,
      },
      data: { readAt: new Date() },
    });
  }

  // Al resolver una solicitud, se conserva el aviso como leído
  removeFriendRequest(userId: string, requestId: string) {
    return this.prisma.notification.updateMany({
      where: {
        userId,
        type: NotificationType.FRIEND_REQUEST,
        data: { path: ['requestId'], equals: requestId },
        readAt: null,
      },
      data: { readAt: new Date() },
    });
  }

  // Datos públicos de quien hace la acción, para guardarlos en data.from
  actor(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, username: true, displayName: true, avatarUrl: true },
    });
  }
}
