import { Body, Controller, Get, HttpCode, Post, Res, Req, UseGuards } from '@nestjs/common';
import type { CookieOptions, Response, Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { COOKIE_NAME, cookieOptions } from './auth.constants';
import { FortyTwoAuthGuard } from './guards/forty-two-auth.guard';
import type { FortyTwoProfile } from './strategies/forty-two.strategy';
import { VerifyTwoFactorDto } from './dto/verify-two-factor.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Public()
    @Post('register')
    async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
        const { token, user } = await this.authService.register(dto);
        res.cookie(COOKIE_NAME, token, cookieOptions);
        return user;
    }

    @Public()
    @Post('login')
    @HttpCode(200)
    async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
        const result = await this.authService.login(dto);
        if ('challengeId' in result) {
            return { requiresTwoFactor: true, challengeId: result.challengeId };
        }
        res.cookie(COOKIE_NAME, result.token, cookieOptions);
        return result.user;
    }

    @Public()
    @Post('logout')
    @HttpCode(204)
    logout(@Res({ passthrough: true }) res: Response) {
        res.clearCookie(COOKIE_NAME, cookieOptions);
    }

    @Get('me')
    me(@CurrentUser() userId: string) {
        return this.authService.me(userId);
    }

    @Public()
    @Get('session')
    session(@Req() req: Request) {
    return this.authService.session(req.cookies?.[COOKIE_NAME]);
    }

    @Public()
    @UseGuards(FortyTwoAuthGuard)
    @Get('42')
    fortyTwoLogin() {
        // El guard redirige a la intra; este metodo no se ejecuta nunca.
    }

    @Public()
    @UseGuards(FortyTwoAuthGuard)
    @Get('42/callback')
    async fortyTwoCallback(
        @Req() req: Request & { user: FortyTwoProfile | null },
        @Res() res: Response,
    ) {
        if (!req.user) {
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=42`);
        }
        const result = await this.authService.loginWithFortyTwo(req.user);
        if ('challengeId' in result) {
            // The fragment (#) never reaches the server or the nginx logs
            return res.redirect(
                `${process.env.FRONTEND_URL}/login#challengeId=${encodeURIComponent(result.challengeId)}`,
            );
        }
        res.cookie(COOKIE_NAME, result.token, cookieOptions);
        res.redirect(`${process.env.FRONTEND_URL}${result.isNew ? '/profile' : '/home'}`);
    }

    @Public()
    @Post('2fa/verify')
    @HttpCode(200)
    async verifyTwoFactor(
        @Body() dto: VerifyTwoFactorDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const { token, user } = await this.authService.verifyTwoFactor(dto.challengeId, dto.code);
        res.cookie(COOKIE_NAME, token, cookieOptions);
        return user;
    }
}
