import { JwtService } from "@nestjs/jwt";
import { OnGatewayConnection, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Namespace, Socket } from "socket.io";
import { getCookie } from "../common/utils/cookies";
import { COOKIE_NAME } from "../auth/auth.constants";
import { Notification } from "../generated/prisma/client";

@WebSocketGateway({ namespace: 'notifications' })
export class NotificationsGateway implements OnGatewayConnection {
    @WebSocketServer()
    server: Namespace;

    constructor(private readonly jwt: JwtService) {}

    async handleConnection(client: Socket) {
        const token = getCookie(client.handshake.headers.cookie, COOKIE_NAME);
        try {
            if (!token) throw new Error('No token');
            const { sub } = await this.jwt.verifyAsync<{ sub: string }>(token);
            await client.join(`user:${sub}`);
        } catch {
            client.disconnect();
        }
    }

    emit(notification: Notification) {
        this.server.to(`user:${notification.userId}`).emit('notification:new', notification);
    }
}