import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { publicUserSelect } from '../users/public-user.select';
import { NotificationType } from '../notifications/notification-type';
import { NotificationsService } from '../notifications/notifications.service';
import { PresenceService } from '../presence/presence.service';

@Injectable()
export class FriendsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly notifications: NotificationsService,
        private readonly presence: PresenceService,
    ) {}

    // POST /friends/requests
    async sendRequest(requesterId: string, addresseeId: string) {
        // No puedes mandarte una solicitud a ti mismo
        if (requesterId === addresseeId) {
            throw new BadRequestException('You cannot send a friend request to yourself');
        }

        // El solicitado debe existir
        const addressee = await this.prisma.user.findUnique({
            where: {id: addresseeId}
        });
        if (!addressee) {
            throw new NotFoundException('User not found');
        }

        // No puedes mandar una solicitud si ya se ha enviado antes o ya sois amigos
        const existing = await this.prisma.friendship.findFirst({
            where: {
                OR: [
                        {requesterId, addresseeId },
                        {requesterId: addresseeId, addresseeId: requesterId},
                    ],
                },
            });
        if (existing) {
            throw new ConflictException(
                existing.status === 'ACCEPTED' ? 'You are already friends' : 'A friend request already exists',
            );
        }

        // Creación de la solicitud y notificación (status es PENDING predeterminado)
        const request = await this.prisma.friendship.create({
            data: { requesterId, addresseeId },
        });
        await this.notifications.notify([addresseeId], NotificationType.FRIEND_REQUEST, {
            requestId: request.id,
            from: await this.notifications.actor(requesterId),
        });
        return request;
    }
    
    // GET /friends/requests
    getRequests(userId: string) {
        return this.prisma.friendship.findMany({
            where: {
                status: 'PENDING',
                OR: [{ requesterId: userId }, { addresseeId: userId }],
            },
            select: {
                id: true,
                requesterId: true,
                addresseeId: true,
                status: true,
                createdAt: true,
                requester: { select: publicUserSelect },
                addressee: { select: publicUserSelect },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    // PATCH /friends/requests/:id
    async respondToRequest(userId: string, requestId: string, status: 'ACCEPTED' | 'DECLINED') {
        return status === 'ACCEPTED'
        ? this.acceptRequest(userId, requestId)
        : this.rejectRequest(userId, requestId);
    }
    
    private async findPendingRequestFor( requestId: string, userId: string,
        role: 'requester' | 'addressee',) {

        const request = await this.prisma.friendship.findUnique({ where: { id: requestId } });
        if (!request) {
          throw new NotFoundException('Friend request not found');
        }
      
        const allowedUserId = (role === 'addressee' ? request.addresseeId : request.requesterId);
        if (allowedUserId !== userId) {
          throw new ForbiddenException('You are not allowed to manage this request');
        }
      
        if (request.status !== 'PENDING') {
          throw new ConflictException('This request has already been accepted');
        }
      
        return request;
    }

    // Usado por respondToRequest
    async acceptRequest(userId: string, requestId: string) {
        const request = await this.findPendingRequestFor(requestId, userId, 'addressee');
        const updated = await this.prisma.friendship.update({
            where: { id: requestId },
            data: { status: 'ACCEPTED' },
        });
        await this.notifications.removeFriendRequest(userId, requestId);
        await this.notifications.notify([request.requesterId], NotificationType.FRIEND_ACCEPTED, {
            from: await this.notifications.actor(userId),
        });
        return updated;
    }

    // Usado por respondToRequest
    async rejectRequest(userId: string, requestId: string) {
        const request = await this.findPendingRequestFor(requestId, userId, 'addressee');
        await this.prisma.friendship.delete({ where: { id: requestId } });
        await this.notifications.removeFriendRequest(userId, requestId);
        return { ...request, status: 'DECLINED' as const };
    }

    // DELETE /friends/requests/:id
    async cancelRequest(userId: string, requestId: string) {
        const request = await this.findPendingRequestFor(requestId, userId, 'requester');
        await this.prisma.friendship.delete({ where: { id: requestId } });
        await this.notifications.removeFriendRequest(request.addresseeId, requestId);
    }

    // GET /friends
    async getFriends(userId: string) {
        const friendships = await this.prisma.friendship.findMany({
            where: {
                status: 'ACCEPTED',
                OR: [{ requesterId: userId }, { addresseeId: userId}]
            },
            select: {
                requester: { select: publicUserSelect },
                addressee: { select: publicUserSelect}
            }
        });
        
        return friendships.map((friendship) => {
            const friend = friendship.requester.id === userId ? friendship.addressee : friendship.requester;
            return { ...friend, online: this.presence.isOnline(friend.id) };
        });
    }

    private findFriendship(userId1: string, userId2: string)
    {
        return this.prisma.friendship.findFirst({
            where: {
                status: 'ACCEPTED',
                OR: [
                    { requesterId: userId1, addresseeId: userId2 },
                    { requesterId: userId2, addresseeId: userId1 }
                ]
            }
        });
    }

    async areFriends(userId1: string, userId2: string)
    {
        const friendship = await this.findFriendship(userId1, userId2);
        return friendship !== null;
    }

    // GET /friends/search?q=
    async searchUsers(userId: string, query: string) {
        const users = await this.prisma.user.findMany({
            where: {
                id: { not: userId },
                OR: [
                    { username: { contains: query, mode: 'insensitive' } },
                    { displayName: { contains: query, mode: 'insensitive' } },
                ],
            },
            select: {
                ...publicUserSelect,
                // Request sent by this user to me
                sentFriendRequests: { where: { addresseeId: userId }, select: { status: true } },
                // Request sent by me to this user
                receivedFriendRequests: { where: { requesterId: userId }, select: { status: true } },
            },
            orderBy: { username: 'asc' },
            take: 20,
        });

        return users.map(({ sentFriendRequests, receivedFriendRequests, ...user }) => {
            const incoming = sentFriendRequests[0];
            const outgoing = receivedFriendRequests[0];
            const friendship = outgoing ?? incoming;
            return {
                ...user,
                friendshipStatus: friendship?.status ?? null,
                requestDirection: friendship ? (outgoing ? 'OUTGOING' : 'INCOMING') : null,
            };
        });
    }

    // DELETE /friends/:friendId
    async removeFriend(userId: string, friendId: string) {
        const friendship = await this.findFriendship(userId, friendId);
        if (!friendship)
            throw new NotFoundException('You are not friends  with this user')
        await this.prisma.friendship.delete({ where: {id: friendship.id } });
    }
}
