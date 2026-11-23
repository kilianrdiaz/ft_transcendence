import {
  Post,
  Body,
  Controller,
  Get,
  Param,
  ForbiddenException,
  ParseUUIDPipe,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { MessagesGateway } from './messages.gateway';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('conversations')
export class MessagesController {
  constructor(
    private readonly messagesService: MessagesService,
    private readonly messagesGateway: MessagesGateway,
  ) {}

  @Get(':id/messages')
  async findAll(
    @Param('id') conversationId: string,
    @CurrentUser() userId: string,
  ) {
    try {
      return await this.messagesService.findAll(userId, conversationId);
    } catch {
      throw new ForbiddenException('No tienes acceso a esta conversación');
    }
  }

  @Post(':id/read/:messageId')
  async markRead(
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() userId: string,
  ) {
    const result = await this.messagesService.markRead(
      userId,
      conversationId,
      messageId,
    );
    this.messagesGateway.notifyConversationUpdated(conversationId, [userId]);
    return result;
  }

  @Post(':id/messages')
  async send(
    @Param('id') conversationId: string,
    @CurrentUser() userId: string,
    @Body() dto: SendMessageDto,
  ) {
    let message;
    try {
      message = await this.messagesService.create(userId, {
        conversationId,
        content: dto.content,
      });
    } catch {
      throw new ForbiddenException('No tienes acceso a esta conversación');
    }
    await this.messagesGateway.broadcastNewMessage(message);
    return message;
  }
}
