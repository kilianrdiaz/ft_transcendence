import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const publicUserSelect = {
    id: true,
    username: true,
    displayName: true,
    avatarUrl: true,
};

@Injectable()
export class FriendsService {
    constructor(private readonly prisma: PrismaService) {}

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

        // Creación de la solicitud (status es PENDING predeterminado)
        return this.prisma.friendship.create({
            data: { requesterId, addresseeId }
        });
    }

    async getRequests(userId: string) {
        const received = await this.prisma.friendship.findMany({
            where: { addresseeId: userId, status: 'PENDING' },
            select: {
                id: true,
                createdAt: true,
                requester: { select: publicUserSelect },
            },
            orderBy: { createdAt: 'desc' },
        });
    
        const sent = await this.prisma.friendship.findMany({
            where: { requesterId: userId, status: 'PENDING' },
            select: {
                id: true,
                createdAt: true,
                addressee: { select: publicUserSelect },
            },
            orderBy: { createdAt: 'desc' },
        });

        return { received, sent };
    }
}
