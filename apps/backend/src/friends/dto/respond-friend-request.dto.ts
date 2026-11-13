import { IsIn } from 'class-validator';

export class RespondFriendRequestDto {
    @IsIn(['ACCEPTED', 'DECLINED'])
    status: 'ACCEPTED' | 'DECLINED';
}