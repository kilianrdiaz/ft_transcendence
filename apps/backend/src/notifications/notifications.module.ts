import { Module } from "@nestjs/common";
import { NotificationsController } from "./notifications.controller";
import { NotificationsService } from "./notifications.service";
import { JwtModule } from "@nestjs/jwt";
import { NotificationsGateway } from "./notifications.gateway";
import { PresenceModule } from '../presence/presence.module';

@Module({
    imports: [
        JwtModule.registerAsync({
            useFactory: () => ({ secret: process.env.JWT_SECRET }),
        }),
        PresenceModule,
    ],
    controllers: [NotificationsController],
    providers: [NotificationsService, NotificationsGateway],
    exports: [NotificationsService],
})
export class NotificationsModule {}