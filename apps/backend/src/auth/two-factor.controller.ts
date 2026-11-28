import {
    BadRequestException,
    Body,
    Controller,
    Get,
    HttpCode,
    NotFoundException,
    Post,
  } from '@nestjs/common';
  import { CurrentUser } from '../common/decorators/current-user.decorator';
  import { PrismaService } from '../prisma/prisma.service';
  import { TwoFactorCodeDto } from './dto/two-factor-code.dto';
  import { TwoFactorService } from './two-factor.service';
  
  @Controller('auth/2fa')
  export class TwoFactorController {
    constructor(
      private readonly prisma: PrismaService,
      private readonly twoFactor: TwoFactorService,
    ) {}
  
    private async getUser(userId: string) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new NotFoundException('User not found');
      return user;
    }
  
    @Get('status')
    async status(@CurrentUser() userId: string) {
      const user = await this.getUser(userId);
      return { enabled: user.twoFactorEnabled };
    }
  
    // Saves a new secret (not active yet) and returns the QR to scan.
    // Calling it again before enabling just replaces the secret.
    @Post('setup')
    @HttpCode(200)
    async setup(@CurrentUser() userId: string) {
      const user = await this.getUser(userId);
      if (user.twoFactorEnabled)
        throw new BadRequestException('El 2FA ya está activado');
      const secret = this.twoFactor.generateSecret();
      await this.prisma.user.update({
        where: { id: userId },
        data: { twoFactorSecret: secret },
      });
      const otpauthUrl = this.twoFactor.otpauthUrl(secret, user.username);
      return {
        secret,
        otpauthUrl,
        qrCodeDataUrl: await this.twoFactor.qrDataUrl(otpauthUrl),
      };
    }
  
    // A valid code proves the app was set up correctly
    @Post('enable')
    @HttpCode(200)
    async enable(@CurrentUser() userId: string, @Body() { code }: TwoFactorCodeDto) {
      const user = await this.getUser(userId);
      if (user.twoFactorEnabled)
        throw new BadRequestException('El 2FA ya está activado');
      if (!user.twoFactorSecret)
        throw new BadRequestException('Primero configura el 2FA');
      if (!this.twoFactor.verify(user.twoFactorSecret, code))
        throw new BadRequestException('Código incorrecto');
      await this.prisma.user.update({
        where: { id: userId },
        data: { twoFactorEnabled: true },
      });
      return { enabled: true };
    }
  
    // A valid code proves the user still has the phone
    @Post('disable')
    @HttpCode(200)
    async disable(@CurrentUser() userId: string, @Body() { code }: TwoFactorCodeDto) {
      const user = await this.getUser(userId);
      if (!user.twoFactorEnabled || !user.twoFactorSecret)
        throw new BadRequestException('El 2FA no está activado');
      if (!this.twoFactor.verify(user.twoFactorSecret, code))
        throw new BadRequestException('Código incorrecto');
      await this.prisma.user.update({
        where: { id: userId },
        data: { twoFactorEnabled: false, twoFactorSecret: null },
      });
      return { enabled: false };
    }
  }