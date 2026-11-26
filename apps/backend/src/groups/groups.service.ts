import { ForbiddenException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { publicUserSelect } from '../users/public-user.select';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { ConversationsService } from '../conversations/conversations.service';
import type { Prisma } from '../generated/prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/notification-type';

@Injectable()
export class GroupsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly conversations: ConversationsService,
        private readonly notifications: NotificationsService,
    ) { }

    // ---------- permisos (se reutilizan en los pasos siguientes) ----------

    // 404 si no es miembro: así no se revela que el grupo existe
    async getMembership(groupId: string, userId: string) {
        const membership = await this.prisma.groupMember.findUnique({
            where: { groupId_userId: { groupId, userId } },
        });
        if (!membership) throw new NotFoundException('Group not found');
        return membership;
    }

    async assertAdmin(groupId: string, userId: string) {
        const membership = await this.getMembership(groupId, userId);
        if (membership.role !== 'ADMIN') {
            throw new ForbiddenException('Only group admins can do this');
        }
        return membership;
    }

    // ---------- CRUD ----------

    async findAll(userId: string) {
        const groups = await this.prisma.group.findMany({
            where: { members: { some: { userId } } },
            include: {
                _count: { select: { members: true } },
                members: { where: { userId }, select: { role: true } },
            },
            orderBy: { name: 'asc' },
        });
        return groups.map(({ _count, members, ...group }) => ({
            ...group,
            memberCount: _count.members,
            myRole: members[0].role,
        }));
    }

    async findOne(userId: string, id: string) {
        const group = await this.prisma.group.findFirst({
            where: { id, members: { some: { userId } } },
            include: {
                members: {
                    include: { user: { select: publicUserSelect } },
                    orderBy: { joinedAt: 'asc' },
                },
            },
        });
        if (!group) throw new NotFoundException('Group not found');

        const { members, ...data } = group;
        return {
            ...data,
            myRole: members.find((m) => m.userId === userId)!.role,
            members: members.map(({ user, role, joinedAt }) => ({ user, role, joinedAt })),
        };
    }

    async create(userId: string, dto: CreateGroupDto) {
        const group = await this.prisma.group.create({
            data: { ...dto, members: { create: { userId, role: 'ADMIN' } } },
        });
        return this.findOne(userId, group.id);
    }

    async update(userId: string, id: string, dto: UpdateGroupDto) {
        await this.assertAdmin(id, userId);
        await this.prisma.group.update({ where: { id }, data: dto });
        const members = await this.prisma.groupMember.findMany({
            where: { groupId: id, userId: { not: userId } },
            select: { userId: true },
        });
        await this.notifications.notify(
            members.map((m) => m.userId),
            NotificationType.GROUP_UPDATED,
            await this.groupData(id, userId),
        );
        return this.findOne(userId, id);
    }

    async remove(userId: string, id: string) {
        await this.assertAdmin(id, userId);
        const data = await this.groupData(id, userId);
        const members = await this.prisma.groupMember.findMany({
            where: { groupId: id, userId: { not: userId } },
            select: { userId: true },
        });
        const events = await this.prisma.event.findMany({ where: { groupId: id }, select: { id: true } });
        for (const e of events) {
            await this.conversations.deleteEventChat(e.id);
        }
        await this.prisma.group.delete({ where: { id } });
        await this.notifications.notify(
            members.map((m) => m.userId),
            NotificationType.GROUP_DELETED,
            { groupName: data.groupName, from: data.from },
        );
        return { deleted: true };
    }

    // ---------- miembros ----------

    async addMembers(actorId: string, groupId: string, userIds: string[]) {
        await this.assertAdmin(groupId, actorId);
        const ids = [...new Set(userIds)].filter((id) => id !== actorId);

        // Solo se puede añadir a amigos de quien añade
        const friendships = await this.prisma.friendship.findMany({
            where: {
                status: 'ACCEPTED',
                OR: [
                    { requesterId: actorId, addresseeId: { in: ids } },
                    { addresseeId: actorId, requesterId: { in: ids } },
                ],
            },
        });
        const friendIds = new Set(
            friendships.map((f) => (f.requesterId === actorId ? f.addresseeId : f.requesterId)),
        );
        if (ids.some((id) => !friendIds.has(id))) {
            throw new BadRequestException('You can only add your friends to a group');
        }

        const added = await this.prisma.groupMember.createManyAndReturn({
            data: ids.map((userId) => ({ groupId, userId })),
            skipDuplicates: true,
        });

        // Los nuevos quedan apuntados a los eventos del grupo que aún no han empezado
        const upcoming = await this.prisma.event.findMany({
            where: { groupId, startsAt: { gt: new Date() } },
            select: { id: true },
        });
        if (added.length && upcoming.length) {
            await this.prisma.eventParticipant.createMany({
                data: upcoming.flatMap((e) =>
                    added.map((m) => ({ eventId: e.id, userId: m.userId, status: 'ACCEPTED' as const })),
                ),
                skipDuplicates: true,
            });
            for (const e of upcoming) {
                for (const m of added) {
                    await this.conversations.addToEventChat(e.id, m.userId);
                }
            }
        }
        if (added.length) {
            await this.notifications.notify(
                added.map((m) => m.userId),
                NotificationType.GROUP_ADDED,
                await this.groupData(groupId, actorId),
            );
        }
        return this.findOne(actorId, groupId);
    }

    async removeMember(actorId: string, groupId: string, targetId: string) {
        await this.assertAdmin(groupId, actorId);
        if (targetId === actorId) {
            throw new BadRequestException('Use DELETE /groups/:id/members/me to leave the group');
        }
        await this.findMember(groupId, targetId);
        const data = await this.groupData(groupId, actorId);
        await this.removeMembership(groupId, targetId);
        await this.notifications.notify([targetId], NotificationType.GROUP_REMOVED, data);
        return this.findOne(actorId, groupId);
    }

    async leave(userId: string, groupId: string) {
        await this.getMembership(groupId, userId);
        const promoted = await this.removeMembership(groupId, userId);
        await this.notifyPromoted(groupId, promoted);
        return { left: true };
    }

    async updateRole(actorId: string, groupId: string, targetId: string, role: 'ADMIN' | 'MEMBER') {
        await this.assertAdmin(groupId, actorId);
        const member = await this.findMember(groupId, targetId);
        if (member.role === role) return this.findOne(actorId, groupId);

        const promoted = await this.prisma.$transaction(async (tx) => {
            await tx.groupMember.update({
                where: { groupId_userId: { groupId, userId: targetId } },
                data: { role },
            });
            // Si un admin se quita los permisos y era el último, otro pasa a ser admin
            return this.ensureAdmin(tx, groupId, targetId);
        });

        // Si era el único miembro, vuelve a ser admin él mismo: no ha cambiado nada
        if (promoted !== targetId) {
            if (targetId !== actorId) {
                await this.notifications.notify(
                    [targetId],
                    NotificationType.GROUP_ROLE_CHANGED,
                    { ...(await this.groupData(groupId, actorId)), role },
                );
            }
            await this.notifyPromoted(groupId, promoted);
        }
        return this.findOne(actorId, groupId);
    }

    // ---------- reglas internas ----------

    private async groupData(groupId: string, actorId: string) {
        const group = await this.prisma.group.findUniqueOrThrow({
            where: { id: groupId },
            select: { name: true },
        });
        return { groupId, groupName: group.name, from: await this.notifications.actor(actorId) };
    }

    private async notifyPromoted(groupId: string, userId: string | null) {
        if (!userId) return;
        const group = await this.prisma.group.findUniqueOrThrow({
            where: { id: groupId },
            select: { name: true },
        });
        await this.notifications.notify([userId], NotificationType.GROUP_ROLE_CHANGED, {
            groupId,
            groupName: group.name,
            role: 'ADMIN',
            from: null,
        });
    }

    // Como getMembership, pero para el usuario sobre el que se actúa
    private async findMember(groupId: string, userId: string) {
        const member = await this.prisma.groupMember.findUnique({
            where: { groupId_userId: { groupId, userId } },
        });
        if (!member) throw new NotFoundException('Member not found');
        return member;
    }

    // Salir o ser expulsado: todo en una transacción
    private async removeMembership(groupId: string, userId: string): Promise<string | null> {
        const joined = await this.prisma.eventParticipant.findMany({
            where: { userId, event: { groupId } },
            select: { eventId: true },
        });

        const promoted = await this.prisma.$transaction(async (tx) => {
            await tx.eventParticipant.deleteMany({ where: { userId, event: { groupId } } });
            await tx.groupMember.delete({ where: { groupId_userId: { groupId, userId } } });
            const remaining = await tx.groupMember.count({ where: { groupId } });
            if (remaining === 0) {
                await tx.group.delete({ where: { id: groupId } });
                return null;
            }
            return this.ensureAdmin(tx, groupId);
        });

        for (const { eventId } of joined) {
            await this.conversations.removeFromEventChat(eventId, userId);
        }
        return promoted;
    }

    // Si no hay admins, el miembro más antiguo pasa a serlo (evitando a `excludeId` si hay otro).
    // Devuelve el id del nuevo admin, o null si no ha hecho falta.
    private async ensureAdmin(
        tx: Prisma.TransactionClient,
        groupId: string,
        excludeId?: string,
    ): Promise<string | null> {
        const admins = await tx.groupMember.count({ where: { groupId, role: 'ADMIN' } });
        if (admins > 0) return null;
        const oldest =
            (await tx.groupMember.findFirst({
                where: { groupId, userId: { not: excludeId } },
                orderBy: { joinedAt: 'asc' },
            })) ??
            (await tx.groupMember.findFirst({ where: { groupId }, orderBy: { joinedAt: 'asc' } }));
        if (!oldest) return null;
        await tx.groupMember.update({
            where: { groupId_userId: { groupId, userId: oldest.userId } },
            data: { role: 'ADMIN' },
        });
        return oldest.userId;
    }
}