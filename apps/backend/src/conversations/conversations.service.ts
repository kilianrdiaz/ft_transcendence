import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AddParticipantDto } from './dto/add-participant.dto';
import { MessagesGateway } from '../messages/messages.gateway';
import type { Prisma } from '../generated/prisma/client';

const chatInclude = {
  participants: { include: { user: { select: { displayName: true} } } },
  messages: { orderBy: { createdAt: 'desc' }, take: 1 },
  event: { select: { title: true } },
} satisfies Prisma.ConversationInclude;

type ChatWithRelations = Prisma.ConversationGetPayload<{ include: typeof chatInclude }>;

@Injectable()
export class ConversationsService {

  constructor(private readonly prisma: PrismaService,
	      private readonly gateway: MessagesGateway) {}

  create(createConversationDto: CreateConversationDto) {
    const { participantIds, ...rest } = createConversationDto;

    return this.prisma.conversation.create({
    data: { ...rest, 
    participants: { 
    create: participantIds.map((userId) => ({ userId })), }, }, });
  }

  private toChat(c: ChatWithRelations){
  
    return {
      id: c.id,
      type: c.type,
      title: c.event?.title ?? null,
      participants: c.participants.map((p) => ({
        userId: p.userId,
        displayName: p.user.displayName,
      })),
      lastMessage: c.messages[0] ?? null,
    };
  }

  async findAll(userId: string) {
    
    const conversations = await this.prisma.conversation.findMany({
      where: { 
        participants: { 
          some: { 
	    userId } } },
      include: chatInclude,
      });

      return conversations.map((c) => this.toChat(c));
  }

  async startDirect(userId: string, otherUserId: string) {
    
    if (userId === otherUserId) 
    {
      throw new BadRequestException('No puedes abrir un chat contigo mismo');
    }

    const other = await this.prisma.user.findUnique({ where: { id: otherUserId },});
    
    if (!other) 
    {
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
    const conversation = existing ?? 
      (await this.prisma.conversation.create({
         data: {
	   type: 'DIRECT',
	   participants: { create: [{ userId }, { userId: otherUserId }] },
	 },
	 include: chatInclude,
    }));

    // return what frontend is expecting to reciebe 
     return this.toChat(conversation);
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
    
	  return this.prisma.conversation.delete({ where: {id} });
  }

  addParticipant(conversationId: string, addParticipantDto: AddParticipantDto){
    
	  return this.prisma.conversationParticipant.create({
		  data: { conversationId, userId: addParticipantDto.userId}, });
  }

  removeParticipant(conversationId: string, userId: string){
    
	  return this.prisma.conversationParticipant.delete({ where: { 
		  					      conversationId_userId: { 
							      conversationId, userId } }});
  }

  findEventChat(eventId: string){
  
    return this.prisma.conversation.findUnique({ where: { eventId } });
  }
  

  async createEventChat(eventId: string){
  
    const { ownerId } = await this.prisma.event.findUniqueOrThrow({
      where: { id: eventId }, 
      select: {ownerId: true },
    });

    return this.prisma.conversation.create({
      data: {
        type: 'EVENT',
        eventId,
        participants: { create: [{ userId: ownerId }] },
      },
    });
  }
  
  async findOrCreateEventChat(eventId: string){  
  
    return (await this.findEventChat(eventId)) ?? (await this.createEventChat(eventId));
  }

  addParticipantIfMissing(conversationId: string, userId: string){
  
   return this.prisma.conversationParticipant.createMany({
     data: [{conversationId, userId}],
     skipDuplicates: true,
   });
  }

  async addToEventChat(eventId: string, userId: string){
  
  const chat = await this.findOrCreateEventChat(eventId);
  await this.addParticipantIfMissing(chat.id, userId);
  const ids = await this.findParticipantIds(chat.id);
  this.gateway.notifyConversationUpdated(chat.id, ids);
  }

  removeParticipantIfPresent(conversationId: string, userId: string){
  
    return this.prisma.conversationParticipant.deleteMany({
      where: {conversationId, userId}
    });
  }
  

  async removeFromEventChat(eventId: string, userId: string){
  
  const chat = await this.findEventChat(eventId);

  if (!chat)
	  return;

  await this.removeParticipantIfPresent(chat.id, userId);
  const ids = await this.findParticipantIds(chat.id);
  this.gateway.notifyConversationUpdated(chat.id, [...ids, userId]);
  }

  private async findParticipantIds(conversationId: string){
  
  const rows = await this.prisma.conversationParticipant.findMany({
    where: { conversationId }, 
    select: { userId: true},
   });

   return rows.map((p) => p.userId);
  }
  
  async deleteEventChat(eventId: string){
  
  const chat = await this.findEventChat(eventId);

  if (!chat)
	  return;

  const ids = await this.findParticipantIds(chat.id);
  await this.prisma.conversation.delete({ where: { id: chat.id } });
  this.gateway.notifyConversationUpdated(chat.id, ids);
  }
}
