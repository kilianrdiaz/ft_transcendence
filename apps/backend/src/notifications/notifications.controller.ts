import { Controller, Get, Param, ParseUUIDPipe, Post } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { CurrentUser } from "../common/decorators/current-user.decorator";

@Controller('notifications')
export class NotificationsController {
    constructor(private readonly notifications: NotificationsService) {}

    @Get()
    findAll(@CurrentUser() userId: string) {
        return this.notifications.findAll(userId);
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
    markRead(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) id: string) {
      return this.notifications.markRead(userId, id);
    }
}