import { Body, Controller, Get, HttpCode, Post, Res, Req, UseGuards } from '@nestjs/common';
import type { CookieOptions, Response, Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { COOKIE_NAME } from './auth.constants';
import { FortyTwoAuthGuard } from './guards/forty-two-auth.guard';
import type { FortyTwoProfile } from './strategies/forty-two.strategy';

const cookieOptions: CookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días, igual que el JWT
    path: '/',
}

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
        const { token, user } = await this.authService.login(dto);
        res.cookie(COOKIE_NAME, token, cookieOptions);
        return user;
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
    @UseGuards(FortyTwoAuthGuard)
    @Get('42')
    fortyTwoLogin() {
        // El guard redirige a la intra; este metodo nunca llega a ejecutarse.
    }

    @Public()
    @UseGuards(FortyTwoAuthGuard)
    @Get('42/callback')
    async fortyTwoCallback(
        @Req() req: Request & { user: FortyTwoProfile },
        @Res() res: Response,
    ) {
        const { token, isNew } = await this.authService.loginWithFortyTwo(req.user);
        res.cookie(COOKIE_NAME, token, cookieOptions);
        res.redirect(`${process.env.FRONTEND_URL}${isNew ? '/welcome' : '/'}`);
    }
}
