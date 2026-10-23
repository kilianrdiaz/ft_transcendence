import { Injectable } from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { PrismaService } from '../prisma/prisma.service';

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
}
