import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { EventsService } from '../events/events.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly eventsService: EventsService
  ) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Patch('me')
  updateMe(@CurrentUser() userId: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(userId, dto);
  }

  @Get(':id')
  findOne(@CurrentUser() viewerId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findPublicById(id, viewerId);
  }

  @Get(':id/events')
  async findEvents(@CurrentUser() viewerId: string, @Param('id', ParseUUIDPipe) id: string) {
    await this.usersService.findPublicById(id, viewerId); // 404 si no existe
    return this.eventsService.findByOwner(viewerId, id);
  }
}