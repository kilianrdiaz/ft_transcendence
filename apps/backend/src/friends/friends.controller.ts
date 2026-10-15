import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post } from '@nestjs/common';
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

    @Get('requests')
    getRequests(@CurrentUser() userId: string){
        return this.friendsService.getRequests(userId);
    }

    @Post('requests/:id/accept')
    acceptRequest(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) requestId: string) {
        return this.friendsService.acceptRequest(userId, requestId);
    }

    @Post('requests/:id/reject')
    @HttpCode(HttpStatus.NO_CONTENT)
    rejectRequest(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) requestId: string) {
        return this.friendsService.rejectRequest(userId, requestId);
    }

    @Delete('requests/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    cancelRequest(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) requestId: string) {
        return this.friendsService.cancelRequest(userId, requestId);
    }

    @Get()
    getFriends(@CurrentUser() userId: string) {
        return this.friendsService.getFriends(userId);
    }

    @Delete(':friendId')
    @HttpCode(HttpStatus.NO_CONTENT)
    removeFriend(@CurrentUser() userId: string, @Param('friendId', ParseUUIDPipe) friendId: string) {
        return this.friendsService.removeFriend(userId, friendId);
    }
}
