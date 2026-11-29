import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { StartDirectDto } from './dto/start-direct.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post('direct')
  startDirect(@CurrentUser() userId: string, @Body() dto: StartDirectDto) {
    return this.conversationsService.startDirect(userId, dto.otherUserId);
  }

  @Get()
  findAll(@CurrentUser() userId: string) {
    return this.conversationsService.findAll(userId);
  }

  @Post('event/:eventId')
  openEventChat(
    @CurrentUser() userId: string,
    @Param('eventId') eventId: string,
  ) {
    return this.conversationsService.openEventChat(userId, eventId);
  }

  @Get(':id')
  findOne(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.conversationsService.findOne(userId, id);
  }
}
