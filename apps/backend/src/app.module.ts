import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { FriendsModule } from './friends/friends.module';
import { EventsModule } from './events/events.module';
import { AuthModule } from './auth/auth.module';
import { ConversationsModule } from './conversations/conversations.module';
import { MessagesModule } from './messages/messages.module';
import { UploadsModule } from './uploads/uploads.module';
import { NotificationsModule } from './notifications/notifications.module';
import { APP_FILTER } from '@nestjs/core';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';
import { HealthModule } from "./health/health.module";
import { GroupsModule } from './groups/groups.module';
import { DataTransferModule } from './data-transfer/data-transfer.module';
// DataTransferModule must be listed first: its routes (/events/export,
// /events/import) have to be registered before GET /events/:id from EventsModule,
// otherwise "export" is parsed as an event id and returns a 400.

@Module({
  imports: [DataTransferModule, PrismaModule, UsersModule, EventsModule, FriendsModule, AuthModule, ConversationsModule,
	  UploadsModule, MessagesModule, NotificationsModule, HealthModule, GroupsModule],
  controllers: [AppController],
  providers: [AppService, { provide: APP_FILTER, useClass: PrismaExceptionFilter },],
})
export class AppModule {}
