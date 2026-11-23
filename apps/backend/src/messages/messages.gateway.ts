import {
  ConnectedSocket,
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  OnGatewayConnection,
} from '@nestjs/websockets';
import { Message } from '../generated/prisma/client';
import { Socket, Namespace } from 'socket.io';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { ConversationRoomDto } from './dto/conversation-room.dto';
import { JwtService } from '@nestjs/jwt';
import { COOKIE_NAME } from '../auth/auth.constants';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { ChatEvents } from './chat.events';

@Public()
@UsePipes(new ValidationPipe())
@WebSocketGateway({ namespace: 'chat' })
export class MessagesGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Namespace;

  constructor(
    private readonly messagesService: MessagesService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    const rawCookies = client.handshake.headers.cookie;

    if (!rawCookies) {
      client.disconnect();
      return;
    }

    const cookiesArray = rawCookies.split('; ');
    const tokenCookie = cookiesArray.find((cookie) =>
      cookie.startsWith(`${COOKIE_NAME}=`),
    );

    if (!tokenCookie) {
      client.disconnect();
      return;
    }

    const token = tokenCookie.split('=')[1];

    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
      client.data.userId = payload.sub;
      await client.join(`user:${payload.sub}`);
    } catch {
      client.disconnect();
    }
  }

  @SubscribeMessage(ChatEvents.MESSAGE_SEND)
  async create(
    @ConnectedSocket() client: Socket,
    @MessageBody() createMessageDto: CreateMessageDto,
  ) {
    try {
      const message = await this.messagesService.create(
        client.data.userId,
        createMessageDto,
      );
      await this.broadcastNewMessage(message);
      return { ok: true, message };
    } catch {
      return { ok: false, error: 'No se pudo enviar el mensaje' };
    }
  }

  @SubscribeMessage(ChatEvents.CONVERSATION_JOIN)
  async join(
    @ConnectedSocket() client: Socket,
    @MessageBody() dto: ConversationRoomDto,
  ) {
    try {
      await this.messagesService.assertParticipant(
        dto.conversationId,
        client.data.userId,
      );
      await client.join(`conversation:${dto.conversationId}`);
      return { ok: true };
    } catch {
      return { ok: false, error: 'No tienes acceso a esta conversación' };
    }
  }

  @SubscribeMessage(ChatEvents.CONVERSATION_LEAVE)
  async leave(
    @ConnectedSocket() client: Socket,
    @MessageBody() dto: ConversationRoomDto,
  ) {
    await client.leave(`conversation:${dto.conversationId}`);
  }

  @SubscribeMessage('findAllMessages')
  findAll(
    @ConnectedSocket() client: Socket,
    @MessageBody() conversationId: string,
  ) {
    return this.messagesService.findAll(client.data.userId, conversationId);
  }

  async broadcastNewMessage(message: Message) {
    const participantIds = await this.messagesService.getParticipantsIds(
      message.conversationId,
    );

    this.server
      .to(participantIds.map((id) => `user:${id}`))
      .emit(ChatEvents.MESSAGE_NEW, message);
    this.server
      .to(participantIds.map((id) => `user:${id}`))
      .emit(ChatEvents.CONVERSATION_UPDATED, {
        conversationId: message.conversationId,
      });
  }

  notifyConversationUpdated(conversationId: string, userIds: string[]) {
    if (userIds.length === 0) return;

    this.server
      .to(userIds.map((id) => `user:${id}`))
      .emit(ChatEvents.CONVERSATION_UPDATED, {
        conversationId: conversationId,
      });
  }
}
