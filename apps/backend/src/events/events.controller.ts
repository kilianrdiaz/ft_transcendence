import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { InviteUsersDto } from './dto/invite-users.dto';
import { RespondInvitationDto } from './dto/respond-invitation.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  create(@CurrentUser() userId: string, @Body() dto: CreateEventDto) {
    return this.eventsService.create(userId, dto);
  }

  @Get()
  findAll(@CurrentUser() userId: string) {
    return this.eventsService.findAll(userId);
  }

  @Get(':id')
  findOne(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.findOne(userId, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventDto,
  ) {
    return this.eventsService.update(userId, id, dto);
  }

  @Post('bulk-delete')
  bulkRemove(@CurrentUser() userId: string, @Body('ids') ids: string[]) {
    return this.eventsService.bulkRemove(userId, ids);
  }

  @Delete(':id')
  remove(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.remove(userId, id);
  }

  @Post(':id/participants')
  attend(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.attend(userId, id);
  }

  @Post(':id/participants/decline')
  decline(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.decline(userId, id);
  }

  @Delete(':id/participants/me')
  cancelAttendance(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.cancelAttendance(userId, id);
  }

  @Delete(':id/participants/:userId')
  removeParticipant(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('userId', ParseUUIDPipe) targetUserId: string,
  ) {
    return this.eventsService.removeParticipant(userId, id, targetUserId);
  }

  @Post(':id/invitations')
  invite(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: InviteUsersDto,
  ) {
    return this.eventsService.invite(userId, id, dto.userIds);
  }

  @Patch(':id/invitation/me')
  respond(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RespondInvitationDto,
  ) {
    return this.eventsService.respondInvitation(userId, id, dto.status);
  }
}
