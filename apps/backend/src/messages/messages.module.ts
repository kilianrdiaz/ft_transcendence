import { Module } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesGateway } from './messages.gateway';
import { PrismaModule } from '../prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [ 
    PrismaModule,
    JwtModule.register({ secret: process.env.JWT_SECRET, signOptions: {expiresIn: '7d' }, })
  ],
  providers: [MessagesGateway, MessagesService],
})
export class MessagesModule {}
