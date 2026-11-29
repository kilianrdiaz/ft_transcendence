import { IsUUID, IsArray, IsOptional, IsEnum } from 'class-validator';
import { ConversationType } from '../../generated/prisma/client';

export class CreateConversationDto {
  @IsEnum(ConversationType)
  type: ConversationType;

  @IsUUID()
  @IsOptional()
  eventId: string;

  @IsArray()
  @IsUUID('4', { each: true })
  participantIds: string[];
}
