import { IsEnum } from 'class-validator' ;
import { ParticipantStatus } from '../../generated/prisma/client' ;

export class UpdateEventParticipantDto {

	@IsEnum(ParticipantStatus)
        status: ParticipantStatus;
}
