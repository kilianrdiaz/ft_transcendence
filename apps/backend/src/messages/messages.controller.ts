import { Controller, Get, Param, ForbiddenException } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('conversations')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService){}
  
  @Get(':id/messages')
  async findAll(@Param('id') conversationId: string, @CurrentUser() userId: string){
  try
  {
  	return await this.messagesService.findAll(userId, conversationId);
  }
  catch
  {
	  throw new ForbiddenException('No tienes acceso a esta conversación');
  }

  }
}
