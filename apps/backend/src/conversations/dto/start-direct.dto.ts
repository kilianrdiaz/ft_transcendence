import { IsUUID } from 'class-validator';

export class StartDirectDto {
  @IsUUID()
  otherUserId: string;
}
