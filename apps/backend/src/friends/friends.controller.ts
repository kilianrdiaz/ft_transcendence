import { Body, Controller, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import { FriendsService } from './friends.service';

@Controller('friends')
export class FriendsController {
    constructor(private readonly friendsService: FriendsService) {}

    @Post('requests')
    sendRequest(@CurrentUser() userId: string, @Body() body: SendFriendRequestDto,) {
        return this.friendsService.sendRequest(userId, body.userId);
    }
}
