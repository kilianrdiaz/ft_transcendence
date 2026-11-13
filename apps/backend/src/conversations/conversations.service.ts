import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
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

  async startDirect(userId: string, otherUserId: string) {
    
    if (userId === otherUserId) 
    {
      throw new BadRequestException('No puedes abrir un chat contigo mismo');
    }

    const other = await this.prisma.user.findUnique({
      where: { id: otherUserId },
    });
    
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
      include: {
        participants: {
          include: { user: { select: { displayName: true } } },
        },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    
    //if chat do not exist create the chat with this two participants
    const conversation = existing ??
	    (await this.prisma.conversation.create({
    		data: {
		  type: 'DIRECT',
		  participants: { create: [{ userId }, { userId: otherUserId }] },
		},
    		include: {
		  participants: {
		    include: { user: { select: { displayName: true } } },
		  },
		  messages: { orderBy: { createdAt: 'desc' }, take: 1 },
		},
    }));
    // return what frontend is expecting to reciebe 
     return { 
       id: conversation.id,
       type: conversation.type,
       participants: conversation.participants.map((p) => ({
	 userId: p.userId, displayName: p.user.displayName, })), 
     lastMessage: conversation.messages[0] ?? null,
     } ;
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
    
	  return this.prisma.conversationParticipant.delete({ where: { 
		  						conversationId_userId: { 
										conversationId, userId } }});
  }
}
