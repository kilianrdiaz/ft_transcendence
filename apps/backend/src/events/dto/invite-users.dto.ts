import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';
export class InviteUsersDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  userIds: string[];
}
