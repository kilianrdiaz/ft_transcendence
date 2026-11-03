import { ConnectedSocket, WebSocketGateway, SubscribeMessage, MessageBody, OnGatewayConnection } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtService } from '@nestjs/jwt';
import { COOKIE_NAME } from '../auth/auth.constants';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { ChatEvents } from './chat.events';

@Public()
@UsePipes(new ValidationPipe())
@WebSocketGateway({namespace: 'chat'})
export class MessagesGateway implements OnGatewayConnection {

  constructor(private readonly messagesService: MessagesService, 
	      private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    const rawCookies = client.handshake.headers.cookie;

    if (!rawCookies)
    {
	    client.disconnect();
	    return;
    }

    const cookiesArray = rawCookies.split('; ');
    const tokenCookie = cookiesArray.find((cookie) => cookie.startsWith(`${COOKIE_NAME}=`));

    if (!tokenCookie)
    {
	    client.disconnect();
	    return;
    }

    const token = tokenCookie.split('=')[1];

    try 
    {
	    const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
	    client.data.userId = payload.sub;
    }

    catch
    {
	    client.disconnect();
    }
  }

  @SubscribeMessage(ChatEvents.MESSAGE_SEND)
  async create(@ConnectedSocket() client: Socket, @MessageBody() createMessageDto: CreateMessageDto) {
	  const message = await this.messagesService.create(client.data.userId, createMessageDto);
	  return { ok: true, message };
  }

  @SubscribeMessage('findAllMessages')
  findAll(@ConnectedSocket() client: Socket, @MessageBody() conversationId: string) {
    return this.messagesService.findAll(client.data.userId, conversationId);
  }

}
