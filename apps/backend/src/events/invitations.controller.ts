import { Controller, Get } from '@nestjs/common';
import { EventsService } from './events.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('invitations')
export class InvitationsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  mine(@CurrentUser() userId: string) {
    return this.eventsService.myInvitations(userId);
  }
}
