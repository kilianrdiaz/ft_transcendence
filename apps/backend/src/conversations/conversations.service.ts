import { Injectable } from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AddParticipantDto } from './dto/add-participant.dto';

@Injectable()
export class ConversationsService {

  constructor(private readonly prisma: PrismaService) {}

  create(createConversationDto: CreateConversationDto) {
    const { participantIds, ...rest } = createConversationDto;

    return this.prisma.conversation.create({
    data: { ...rest, participants: { create: participantIds.map((userId) => ({ userId })), }, }, });
  }

  async findAll(userId: string) {
    	    const conversations = await this.prisma.conversation.findMany( { where: {
            participants: { some: { userId } } },
            include: { 
		    participants: { include: { user: { select: { displayName: true } } }, }, messages: { orderBy: {createdAt: 'desc'}, take: 1}, }, } );

            return conversations.map((c) => ({ id: c.id, type: c.type,
		participants: c.participants.map((p) => ({ userId: p.userId, displayName: p.user.displayName })),
	    	lastMessage: c.messages[0] ?? null, }));
  }

  findOne(id: string) {
    return this.prisma.conversation.findUnique({ where: {id} });
  }

  remove(id: string) {
    return this.prisma.conversation.delete({ where: {id} });
  }

  addParticipant(conversationId: string, addParticipantDto: AddParticipantDto){
    return this.prisma.conversationParticipant.create({
    data: { conversationId, userId: addParticipantDto.userId}, });
  }

  removeParticipant(conversationId: string, userId: string){
    return this.prisma.conversationParticipant.delete({ where: { conversationId_userId: { conversationId, userId } }});
  }
}
