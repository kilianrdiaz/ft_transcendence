import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { AddParticipantDto } from './dto/add-participant.dto';

@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  create(@Body() createConversationDto: CreateConversationDto) {
    return this.conversationsService.create(createConversationDto);
  }

  @Get()
  findAll() {
    return this.conversationsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.conversationsService.findOne(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.conversationsService.remove(id);
  }

  @Post(':id/participants')
  addParticipant(@Body() addParticipantDto: AddParticipantDto, @Param('id') conversationId: string){
    return this.conversationsService.addParticipant( conversationId, addParticipantDto);
  }

  @Delete(':id/participants/:userId')
  removeParticipant(@Param('id') conversationId: string, @Param('userId') userId: string){
    return this.conversationsService.removeParticipant( conversationId, userId);
  }
}
