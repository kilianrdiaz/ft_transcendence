import { OmitType } from '@nestjs/mapped-types';
import { CreateEventDto } from './create-event.dto';

export class CreateGroupEventDto extends OmitType(CreateEventDto, [
  'visibility',
  'inviteeIds',
] as const) {}
