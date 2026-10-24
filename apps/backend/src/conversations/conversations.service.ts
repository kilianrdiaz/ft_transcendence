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

  findAll() {
    return this.prisma.conversation.findMany();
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
