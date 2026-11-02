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

@Module({
  imports: [PrismaModule, UsersModule, EventsModule, FriendsModule, AuthModule, ConversationsModule,
	  UploadsModule, MessagesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
