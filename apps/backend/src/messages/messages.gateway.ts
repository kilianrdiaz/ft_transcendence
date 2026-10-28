import { WebSocketGateway, SubscribeMessage, MessageBody, OnGatewayConnection } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@WebSocketGateway()
export class MessagesGateway implements OnGatewayConnection {
  constructor(private readonly messagesService: MessagesService) {}

  handleConnection(client: Socket) {
    const rawCookies = client.handshake.headers.cookie;

    if (!rawCookies)
    {
	    client.disconnect();
	    return;
    }

    const cookiesArray = rawCookies.split('; ');
    const tokenCookie = cookiesArray.find((c) => c.startsWith(`${COOKIE_NAME}=`));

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
  @SubscribeMessage('createMessage')
  create(@MessageBody() createMessageDto: CreateMessageDto) {
    return this.messagesService.create(createMessageDto);
  }

  @SubscribeMessage('findAllMessages')
  findAll() {
    return this.messagesService.findAll();
  }

  @SubscribeMessage('findOneMessage')
  findOne(@MessageBody() id: number) {
    return this.messagesService.findOne(id);
  }

  @SubscribeMessage('updateMessage')
  update(@MessageBody() updateMessageDto: UpdateMessageDto) {
    return this.messagesService.update(updateMessageDto.id, updateMessageDto);
  }

  @SubscribeMessage('removeMessage')
  remove(@MessageBody() id: number) {
    return this.messagesService.remove(id);
  }
}
