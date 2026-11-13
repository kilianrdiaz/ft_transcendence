import {
  OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Namespace, Socket } from 'socket.io';
import type { Notification as NotificationRow } from '../generated/prisma/client';
import { COOKIE_NAME } from '../auth/auth.constants';
import { getCookie } from '../common/utils/cookies';
import { PrismaService } from '../prisma/prisma.service';
import { PresenceService } from '../presence/presence.service';

@WebSocketGateway({ namespace: 'notifications' })
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Namespace;

  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
    private readonly presence: PresenceService,
  ) {}

  async handleConnection(client: Socket) {
    const token = getCookie(client.handshake.headers.cookie, COOKIE_NAME);
    try {
      if (!token) throw new Error('No token');
      const { sub } = await this.jwt.verifyAsync<{ sub: string }>(token);
      client.data.userId = sub;
      await client.join(`user:${sub}`);
      if (this.presence.connect(sub)) await this.broadcastPresence(sub, true);
    } catch {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId: string | undefined = client.data.userId;
    if (!userId) return; // nunca llegó a autenticarse
    if (this.presence.disconnect(userId)) await this.broadcastPresence(userId, false);
  }

  emit(notification: NotificationRow) {
    this.server.to(`user:${notification.userId}`).emit('notification:new', notification);
  }

  // Avisa solo a los amigos de ese usuario
  private async broadcastPresence(userId: string, online: boolean) {
    const friendships = await this.prisma.friendship.findMany({
      where: { status: 'ACCEPTED', OR: [{ requesterId: userId }, { addresseeId: userId }] },
      select: { requesterId: true, addresseeId: true },
    });
    const rooms = friendships.map((f) =>
      `user:${f.requesterId === userId ? f.addresseeId : f.requesterId}`,
    );
    if (rooms.length) this.server.to(rooms).emit('presence:update', { userId, online });
  }
}