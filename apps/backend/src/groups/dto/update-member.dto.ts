import { IsIn } from 'class-validator';

export class UpdateMemberDto {
    @IsIn(['ADMIN', 'MEMBER'])
    role: 'ADMIN' | 'MEMBER';
}