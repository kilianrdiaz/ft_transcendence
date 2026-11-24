import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post, Patch, Query } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import { FriendsService } from './friends.service';
import { RespondFriendRequestDto } from './dto/respond-friend-request.dto';
import { SearchUsersDto } from './dto/search-users.dto';

@Controller('friends')
export class FriendsController {
    constructor(private readonly friendsService: FriendsService) {}

    // POST /friends/requests
    @Post('requests')
    sendRequest(@CurrentUser() userId: string, @Body() body: SendFriendRequestDto,) {
        return this.friendsService.sendRequest(userId, body.userId);
    }

    @Get('requests')
    getRequests(@CurrentUser() userId: string){
        return this.friendsService.getRequests(userId);
    }

    @Patch('requests/:id')
    respondToRequest(
        @CurrentUser() userId: string,
        @Param('id', ParseUUIDPipe) requestId: string,
        @Body() body: RespondFriendRequestDto,
    ) {
        return this.friendsService.respondToRequest(userId, requestId, body.status);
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

    @Get('search')
    searchUsers(@CurrentUser() userId: string, @Query() query: SearchUsersDto) {
        return this.friendsService.searchUsers(userId, query.q);
    }

    @Delete(':friendId')
    @HttpCode(HttpStatus.NO_CONTENT)
    removeFriend(@CurrentUser() userId: string, @Param('friendId', ParseUUIDPipe) friendId: string) {
        return this.friendsService.removeFriend(userId, friendId);
    }
}
