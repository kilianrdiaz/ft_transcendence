import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth.guard';
import { PassportModule } from '@nestjs/passport';
import { FortyTwoStrategy } from './strategies/forty-two.strategy';
import { UploadsModule } from '../uploads/uploads.module';

@Module({
  imports: [
    UsersModule,
    UploadsModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, FortyTwoStrategy, { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AuthModule {}
