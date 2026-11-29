import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  findAll(
    @CurrentUser() userId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('filter') filter = 'all',
    @Query('kind') kind = 'all',
  ) {
    if (
      page < 1 ||
      page > 100000 ||
      !['all', 'read', 'unread'].includes(filter) ||
      !['all', 'friends', 'events', 'groups'].includes(kind)
    )
      throw new BadRequestException('Filtros inválidos');
    return this.notifications.findAll(userId, page, filter, kind);
  }

  @Get('unread-count')
  unreadCount(@CurrentUser() userId: string) {
    return this.notifications.unreadCount(userId);
  }

  @Post('read-all')
  markAllRead(@CurrentUser() userId: string) {
    return this.notifications.markAllRead(userId);
  }

  @Post(':id/read')
  markRead(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.notifications.markRead(userId, id);
  }
}
