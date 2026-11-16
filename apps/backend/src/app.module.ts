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
import { DataTransferModule } from './data-transfer/data-transfer.module';

@Module({
  imports: [PrismaModule, UsersModule, EventsModule, FriendsModule, AuthModule, ConversationsModule,
	  UploadsModule, MessagesModule, NotificationsModule, HealthModule, DataTransferModule],
  controllers: [AppController],
  providers: [AppService, { provide: APP_FILTER, useClass: PrismaExceptionFilter },],
})
export class AppModule {}
