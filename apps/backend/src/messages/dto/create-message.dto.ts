import { IsUUID, IsString, IsNotEmpty } from 'class-validator';

export class CreateMessageDto {

	@IsUUID()
	conversationId: string;

	@IsString()
	@IsNotEmpty()
	content: string;

}
