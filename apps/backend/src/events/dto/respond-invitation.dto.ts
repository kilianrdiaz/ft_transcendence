import { IsIn } from 'class-validator';
export class RespondInvitationDto {
  @IsIn(['ACCEPTED', 'DECLINED'])
  status: 'ACCEPTED' | 'DECLINED';
}
