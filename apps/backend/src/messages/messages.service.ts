import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { PrismaService } from '../prisma/prisma.service';
import { WsException } from '@nestjs/websockets';

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(senderId: string, createMessageDto: CreateMessageDto) {
    await this.assertParticipant(createMessageDto.conversationId, senderId);

    return this.prisma.message.create({
      data: { ...createMessageDto, senderId },
      include: { sender: { select: { displayName: true, avatarUrl: true } } },
    });
  }

  async findAll(userId: string, conversationId: string) {
    await this.assertParticipant(conversationId, userId);

    return this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      include: { sender: { select: { displayName: true, avatarUrl: true } } },
    });
  }

  async markRead(userId: string, conversationId: string, messageId: string) {
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    const message = await this.prisma.message.findFirst({
      where: { id: messageId, conversationId },
      select: { createdAt: true },
    });
    if (!participant || !message)
      throw new NotFoundException('Conversación o mensaje no encontrado');
    // Never regress the read marker when multiple tabs read concurrently.
    await this.prisma.conversationParticipant.updateMany({
      where: {
        conversationId,
        userId,
        OR: [{ lastReadAt: null }, { lastReadAt: { lt: message.createdAt } }],
      },
      data: { lastReadAt: message.createdAt },
    });
    return { read: true };
  }

  findOne(id: string) {
    return this.prisma.message.findUnique({ where: { id } });
  }

  remove(id: string) {
    return this.prisma.message.delete({ where: { id } });
  }

  async assertParticipant(conversationId: string, userId: string) {
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });

    if (!participant) {
      throw new WsException('Invalid participant');
    }
  }

  async getParticipantsIds(conversationId: string) {
    const participants = await this.prisma.conversationParticipant.findMany({
      where: { conversationId },
      select: { userId: true },
    });
    return participants.map((p) => p.userId);
  }
}
