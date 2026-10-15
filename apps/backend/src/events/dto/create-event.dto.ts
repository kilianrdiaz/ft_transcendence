import { IsUUID, IsString, IsOptional, IsDateString, IsBoolean, IsEnum } from 'class-validator' ;
import { Visibility } from '../../generated/prisma/client';

export class CreateEventDto
{
	// TODO(auth): once the Auth module exists, remove ownerId from here
	// and get it from @CurrentUser() instead. For now, the client sends
	// it manually.
	@IsUUID()
	ownerId: string;

	@IsString()
	title: string;

	@IsString()
	@IsOptional()
	description: string;

	@IsString()
	@IsOptional()
	location: string;

	@IsDateString()
	startsAt: string;

	@IsDateString()
	endsAt: string;

	@IsBoolean()
	@IsOptional()
	allDay: boolean;

	@IsEnum(Visibility)
	visibility: Visibility;
}
