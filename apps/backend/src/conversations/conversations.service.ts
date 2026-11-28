import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AddParticipantDto } from './dto/add-participant.dto';
import { MessagesGateway } from '../messages/messages.gateway';
import type { Prisma } from '../generated/prisma/client';

const chatInclude = {
  participants: {
    include: { user: { select: { displayName: true, avatarUrl: true } } },
  },
  messages: { orderBy: { createdAt: 'desc' }, take: 1 },
  event: { select: { title: true, groupId: true } },
} satisfies Prisma.ConversationInclude;

type ChatWithRelations = Prisma.ConversationGetPayload<{
  include: typeof chatInclude;
}>;

@Injectable()
export class ConversationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: MessagesGateway,
  ) {}

  create(createConversationDto: CreateConversationDto) {
    const { participantIds, ...rest } = createConversationDto;

    return this.prisma.conversation.create({
      data: {
        ...rest,
        participants: {
          create: participantIds.map((userId) => ({ userId })),
        },
      },
    });
  }

  private toChat(c: ChatWithRelations) {
    return {
      id: c.id,
      type: c.type,
      eventId: c.eventId,
      title: c.event?.title ?? null,
      participants: c.participants.map((p) => ({
        userId: p.userId,
        displayName: p.user.displayName,
        avatarUrl: p.user.avatarUrl,
      })),
      lastMessage: c.messages[0] ?? null,
      groupId: c.event?.groupId ?? null,
    };
  }

  async findAll(userId: string) {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        participants: { some: { userId } },
        // Event chats only show up once they have messages
        // or the user opened them (lastReadAt is set in openEventChat)
        OR: [
          { type: 'DIRECT' },
          { messages: { some: {} } },
          { participants: { some: { userId, lastReadAt: { not: null } } } },
        ],
      },
      include: chatInclude,
    });

    return Promise.all(
      conversations.map(async (c) => {
        const readAt = c.participants.find(
          (p) => p.userId === userId,
        )?.lastReadAt;
        const unreadCount = await this.prisma.message.count({
          where: {
            conversationId: c.id,
            senderId: { not: userId },
            ...(readAt ? { createdAt: { gt: readAt } } : {}),
          },
        });
        return { ...this.toChat(c), unreadCount };
      }),
    );
  }

  async startDirect(userId: string, otherUserId: string) {
    if (userId === otherUserId) {
      throw new BadRequestException('No puedes abrir un chat contigo mismo');
    }

    const other = await this.prisma.user.findUnique({
      where: { id: otherUserId },
    });

    if (!other) {
      throw new NotFoundException('Usuario no encontrado');
    }

    //check if the chat already exist with these two users
    const existing = await this.prisma.conversation.findFirst({
      where: {
        type: 'DIRECT',
        AND: [
          { participants: { some: { userId } } },
          { participants: { some: { userId: otherUserId } } },
        ],
      },
      include: chatInclude,
    });

    //if chat do not exist create the chat with this two participants
    const conversation =
      existing ??
      (await this.prisma.conversation.create({
        data: {
          type: 'DIRECT',
          participants: { create: [{ userId }, { userId: otherUserId }] },
        },
        include: chatInclude,
      }));

    // return what frontend is expecting to reciebe
    if (!existing)
      this.gateway.notifyConversationUpdated(conversation.id, [
        userId,
        otherUserId,
      ]);
    return this.toChat(conversation);
  }

  // Opening an event chat must never grant access to a mere viewer or pending invitee.
  async openEventChat(userId: string, eventId: string) {
    const event = await this.prisma.event.findFirst({
      where: {
        id: eventId,
        visibility: { not: 'PERSONAL' },
        OR: [
          { ownerId: userId },
          { participants: { some: { userId, status: 'ACCEPTED' } } },
        ],
      },
      select: { ownerId: true },
    });
    if (!event) throw new NotFoundException('Chat del evento no disponible');
    const chat = await this.prisma.conversation.upsert({
      where: { eventId },
      create: {
        type: 'EVENT',
        eventId,
        participants: { create: { userId: event.ownerId } },
      },
      update: {},
    });
    await this.addParticipantIfMissing(chat.id, userId);
    // Opening the chat on purpose makes it visible in the list (see findAll)
    await this.prisma.conversationParticipant.updateMany({
      where: { conversationId: chat.id, userId, lastReadAt: null },
      data: { lastReadAt: new Date() },
    });
    this.gateway.notifyConversationUpdated(
      chat.id,
      await this.findParticipantIds(chat.id),
    );
    return this.findOne(userId, chat.id);
  }

  async findOne(userId: string, id: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id, participants: { some: { userId } } },
      include: chatInclude,
    });

    if (!conversation)
      throw new NotFoundException('Conversación no encontrada');

    return this.toChat(conversation);
  }

  remove(id: string) {
    return this.prisma.conversation.delete({ where: { id } });
  }

  addParticipant(conversationId: string, addParticipantDto: AddParticipantDto) {
    return this.prisma.conversationParticipant.create({
      data: { conversationId, userId: addParticipantDto.userId },
    });
  }

  removeParticipant(conversationId: string, userId: string) {
    return this.prisma.conversationParticipant.delete({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
    });
  }

  findEventChat(eventId: string) {
    return this.prisma.conversation.findUnique({ where: { eventId } });
  }

  async createEventChat(eventId: string) {
    const { ownerId } = await this.prisma.event.findUniqueOrThrow({
      where: { id: eventId },
      select: { ownerId: true },
    });

    return this.prisma.conversation.create({
      data: {
        type: 'EVENT',
        eventId,
        participants: { create: [{ userId: ownerId }] },
      },
    });
  }

  async findOrCreateEventChat(eventId: string) {
    return (
      (await this.findEventChat(eventId)) ??
      (await this.createEventChat(eventId))
    );
  }

  addParticipantIfMissing(conversationId: string, userId: string) {
    return this.prisma.conversationParticipant.createMany({
      data: [{ conversationId, userId }],
      skipDuplicates: true,
    });
  }

  async addToEventChat(eventId: string, userId: string) {
    const chat = await this.findOrCreateEventChat(eventId);
    await this.addParticipantIfMissing(chat.id, userId);
    const ids = await this.findParticipantIds(chat.id);
    this.gateway.notifyConversationUpdated(chat.id, ids);
  }

  removeParticipantIfPresent(conversationId: string, userId: string) {
    return this.prisma.conversationParticipant.deleteMany({
      where: { conversationId, userId },
    });
  }

  async removeFromEventChat(eventId: string, userId: string) {
    const chat = await this.findEventChat(eventId);

    if (!chat) return;

    await this.removeParticipantIfPresent(chat.id, userId);
    const ids = await this.findParticipantIds(chat.id);
    this.gateway.notifyConversationUpdated(chat.id, [...ids, userId]);
  }

  private async findParticipantIds(conversationId: string) {
    const rows = await this.prisma.conversationParticipant.findMany({
      where: { conversationId },
      select: { userId: true },
    });

    return rows.map((p) => p.userId);
  }

  async deleteEventChat(eventId: string) {
    const chat = await this.findEventChat(eventId);

    if (!chat) return;

    const ids = await this.findParticipantIds(chat.id);
    await this.prisma.conversation.delete({ where: { id: chat.id } });
    this.gateway.notifyConversationUpdated(chat.id, ids);
  }
}
