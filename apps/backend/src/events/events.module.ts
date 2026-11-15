import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { InvitationsController } from './invitations.controller';
import { EventParticipantsService } from './event-participants.service';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ConversationsModule } from '../conversations/conversations.module';

@Module({
  imports: [PrismaModule, NotificationsModule, ConversationsModule],
  controllers: [EventsController, InvitationsController],
  providers: [EventsService, EventParticipantsService],
  exports: [EventsService],
})
export class EventsModule {}
