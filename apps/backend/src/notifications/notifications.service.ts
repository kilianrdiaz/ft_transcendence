import { Injectable, NotFoundException } from "@nestjs/common";
import { NotificationType } from "./notification-type";
import { Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { NotificationsGateway } from "./notifications.gateway";

@Injectable()
export class NotificationsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly gateway: NotificationsGateway
    ) {}
    
    // Crea la misma noti para varios usuarios (sin duplicados)
    async notify(userIds: string[], type: NotificationType, data: Prisma.InputJsonValue) {
        const unique = [...new Set(userIds)];
        if (!unique.length)
            return [];
        const created = await this.prisma.notification.createManyAndReturn({
            data: unique.map((userId) => ({ userId, type, data })),
        });
        created.forEach((n) => this.gateway.emit(n));
        return created;
    }

    findAll(userId: string) {
        return this.prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc'},
            take: 50,
        });
    }

    async unreadCount(userId: string) {
        const count = await this.prisma.notification.count({ where: { userId, readAt: null } });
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

    // Al aceptar, rechazar o cancelar una solicitud, se borra el aviso
    removeFriendRequest(userId: string, requestId: string) {
        return this.prisma.notification.deleteMany({
            where: {
                userId,
                type: NotificationType.FRIEND_REQUEST,
                data: { path: ['requestId'], equals: requestId },
            },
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