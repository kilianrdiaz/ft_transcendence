import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { AddMembersDto } from './dto/add-members.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { EventsService } from '../events/events.service';
import { CreateGroupEventDto } from '../events/dto/create-group-event.dto';

@Controller('groups')
export class GroupsController {
    constructor(
        private readonly groups: GroupsService,
        private readonly events: EventsService,
    ) { }

    @Get()
    findAll(@CurrentUser() userId: string) {
        return this.groups.findAll(userId);
    }

    @Post()
    create(@CurrentUser() userId: string, @Body() dto: CreateGroupDto) {
        return this.groups.create(userId, dto);
    }

    @Get(':id')
    findOne(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.groups.findOne(userId, id);
    }

    @Patch(':id')
    update(
        @CurrentUser() userId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateGroupDto,
    ) {
        return this.groups.update(userId, id, dto);
    }

    @Delete(':id')
    remove(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.groups.remove(userId, id);
    }

    @Post(':id/members')
    addMembers(
      @CurrentUser() userId: string,
      @Param('id', ParseUUIDPipe) id: string,
      @Body() dto: AddMembersDto,
    ) {
      return this.groups.addMembers(userId, id, dto.userIds);
    }
  
    @Delete(':id/members/me')
    leave(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) id: string) {
      return this.groups.leave(userId, id);
    }
  
    @Delete(':id/members/:userId')
    removeMember(
      @CurrentUser() userId: string,
      @Param('id', ParseUUIDPipe) id: string,
      @Param('userId', ParseUUIDPipe) targetId: string,
    ) {
      return this.groups.removeMember(userId, id, targetId);
    }
  
    @Patch(':id/members/:userId')
    updateRole(
      @CurrentUser() userId: string,
      @Param('id', ParseUUIDPipe) id: string,
      @Param('userId', ParseUUIDPipe) targetId: string,
      @Body() dto: UpdateMemberDto,
    ) {
      return this.groups.updateRole(userId, id, targetId, dto.role);
    }

    @Get(':id/events')
    findEvents(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) id: string) {
      return this.events.findGroupEvents(userId, id);
    }
  
    @Post(':id/events')
    createEvent(
      @CurrentUser() userId: string,
      @Param('id', ParseUUIDPipe) id: string,
      @Body() dto: CreateGroupEventDto,
    ) {
      return this.events.createGroupEvent(userId, id, dto);
    }
}